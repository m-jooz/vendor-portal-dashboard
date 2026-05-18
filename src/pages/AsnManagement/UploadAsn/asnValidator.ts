import { BASE_KEYS, ValidationResult } from "./upload.asn.types";

const REQUIRED_FIELDS = [
  "SKU Number",
  "Item Barcode",
  "Product Name",
  "Quantity Units",
  "Category",
  "Sub Category",
];

export const validateASNData = (data: any[], t: any): ValidationResult => {
  const errors: Record<number, string[]> = {};

  data.forEach((row, index) => {
    const rowErrors: string[] = [];
    const usedAttrNames = new Set<string>();

    // Check required fields
    REQUIRED_FIELDS.forEach((field) => {
      if (!row[field]) {
        rowErrors.push(`${t("Field")} "${field}" ${t("is required")}`);
      }
    });

    // Validate quantity
    const quantity = Number(row["Quantity Units"]);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      rowErrors.push(`${t("Field")} "Quantity Units" ${t("must be greater than 0")}`);
    }

    // Validate attribute pairs and check for duplicates
    for (let i = 1; i <= 10; i++) {
      const name = row[`Attribute Name ${i}`]?.toString().trim();
      const value = row[`Attribute Value ${i}`]?.toString().trim();

      if (name && !value) {
        rowErrors.push(`${t("Attribute")} "${name}" ${t("in column")} ${i} ${t("has no value")}`);
      }
      if (!name && value) {
        rowErrors.push(
          `${t("Found value")} "${value}" ${t("in column")} ${i} ${t("without attribute name")}`
        );
      }
      if (name) {
        const lower = name.toLowerCase();
        if (usedAttrNames.has(lower)) {
          rowErrors.push(
            `${t("Attribute name")} "${name}" ${t("is duplicated in this row. Please merge them")}`
          );
        }
        usedAttrNames.add(lower);
      }
    }

    // Flag unknown columns
    Object.keys(row).forEach((key) => {
      if (!key || key.startsWith("__") || key.trim() === "") return;
      const isBase = (BASE_KEYS as readonly string[]).includes(key);
      const isAttr = key.startsWith("Attribute Name") || key.startsWith("Attribute Value");
      if (!isBase && !isAttr) {
        rowErrors.push(
          `${t("Column")} "${key}" ${t("is not allowed. Please use the designated Attributes columns")}`
        );
      }
    });

    if (rowErrors.length > 0) errors[index] = rowErrors;
  });

  return { isValid: Object.keys(errors).length === 0, errors };
};

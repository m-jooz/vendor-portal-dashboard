import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { CategoryMap } from "./upload.asn.types";

interface ColumnConfig {
  header: string;
  key: string;
  width: number;
  type?: "text" | "number" | "list";
  isAttribute?: boolean;
}

const mandatoryColumns: ColumnConfig[] = [
  { header: "SKU Number", key: "sku_number", width: 20, type: "text" },
  { header: "Item Barcode", key: "item_barcode", width: 20, type: "text" },
  { header: "Product Name", key: "product_name", width: 30, type: "text" },
  { header: "Box Name", key: "box_name", width: 20, type: "text" },
  { header: "Quantity Units", key: "quantity_units", width: 15, type: "number" },
  { header: "Category", key: "category", width: 25, type: "list" },
  { header: "Sub Category", key: "sub_category", width: 25, type: "list" },
];

const buildAttributeColumns = (count: number): ColumnConfig[] => {
  const cols: ColumnConfig[] = [];
  for (let i = 1; i <= count; i++) {
    cols.push(
      {
        header: `Attribute Name ${i}`,
        key: `attr_name_${i}`,
        width: 20,
        type: "text",
        isAttribute: true,
      },
      {
        header: `Attribute Value ${i}`,
        key: `attr_value_${i}`,
        width: 20,
        type: "text",
        isAttribute: true,
      }
    );
  }
  return cols;
};

export const generateDynamicTemplate = async (
  categoryData: CategoryMap,
  attributeCount: number = 3
) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("ASN Template");
  const dataSheet = workbook.addWorksheet("DataLists");
  dataSheet.state = "veryHidden";

  const allColumns = [...mandatoryColumns, ...buildAttributeColumns(attributeCount)];
  const categories = Object.keys(categoryData);

  // Populate hidden data sheet with categories and their subcategories
  categories.forEach((cat, i) => {
    const subs = categoryData[cat] || [];
    dataSheet.getCell(i + 1, 1).value = cat;
    subs.forEach((sub, j) => {
      dataSheet.getCell(j + 1, i + 2).value = sub;
    });
    const cleanCatName = cat.replace(/\s+/g, "_");
    workbook.definedNames.add(
      `DataLists!$${dataSheet.getCell(1, i + 2).address}:$${dataSheet.getCell(subs.length || 1, i + 2).address}`,
      cleanCatName
    );
  });

  worksheet.columns = allColumns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width,
  }));

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFF" } };
  headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "4472C4" } };

  allColumns.forEach((col, index) => {
    if (col.isAttribute) {
      headerRow.getCell(index + 1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "70AD47" },
      };
    }
  });

  // Add data validation for 500 rows
  for (let rowIdx = 2; rowIdx <= 500; rowIdx++) {
    allColumns.forEach((col, colIndex) => {
      const cell = worksheet.getCell(rowIdx, colIndex + 1);

      if (col.key === "category") {
        cell.dataValidation = {
          type: "list",
          allowBlank: false,
          formulae: [`DataLists!$A$1:$A$${categories.length}`],
        };
      } else if (col.key === "sub_category") {
        const catColLetter = worksheet.getColumn("category").letter;
        cell.dataValidation = {
          type: "list",
          allowBlank: false,
          formulae: [`=INDIRECT(SUBSTITUTE(${catColLetter}${rowIdx}," ","_"))`],
        };
      } else if (col.type === "number") {
        cell.dataValidation = {
          type: "decimal",
          operator: "greaterThan",
          formulae: [0],
        };
      }

      cell.border = {
        top: { style: "thin", color: { argb: "E0E0E0" } },
        left: { style: "thin", color: { argb: "E0E0E0" } },
        bottom: { style: "thin", color: { argb: "E0E0E0" } },
        right: { style: "thin", color: { argb: "E0E0E0" } },
      };
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const fileName = `ASN_Template_${new Date().toISOString().split("T")[0]}.xlsx`;
  saveAs(new Blob([buffer]), fileName);
};

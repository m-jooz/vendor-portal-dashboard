export const processFinalData = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const get = (keys: string[]) => {
      const found = Object.keys(row).find((k) =>
        keys.some((p) => p.toLowerCase() === k.trim().toLowerCase())
      );
      return found ? row[found] : undefined;
    };

    // Collect attributes from paired columns
    const attrMap = new Map<string, string>();
    for (let i = 1; i <= 10; i++) {
      const name = row[`Attribute Name ${i}`]?.toString().trim();
      const value = row[`Attribute Value ${i}`]?.toString().trim();
      if (name && value) {
        const existing = attrMap.get(name);
        attrMap.set(name, existing ? `${existing}, ${value}` : value);
      }
    }

    return {
      skuNumber: String(get(["SKU Number"]) || "").trim(),
      barcode: String(get(["Item Barcode"]) || "").trim(),
      name: String(get(["Product Name"]) || "").trim(),
      quantity: Number(get(["Quantity Units"])) || 0,
      boxName: String(get(["Box Name"]) || `Box-${index + 1}`).trim(),
      categoryId: row.categoryId,
      subCategoryId: row.subCategoryId,
      extraFeature: Object.fromEntries(attrMap),
    };
  });
};

export const countUniqueSKUs = (data: any[]): number => {
  return new Set(data.map((row) => String(row["SKU Number"]).trim())).size;
};

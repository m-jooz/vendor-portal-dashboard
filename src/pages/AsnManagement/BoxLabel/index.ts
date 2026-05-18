import { css } from "./label.css";
import { logo } from "./logo";
import { generateBarcodeSvg } from "./barcode";
export { AllBoxesBarcodesSheet } from "./all-boxes";
export type { AllBoxesBarcodesData } from "./all-boxes";

export type BoxLabelData = {
  boxName: string;
  boxBarcode: string;
  skuCount: string | number;
  skuQty: string | number;
  asnRef: string;
};

export function BoxLabel(data: BoxLabelData): string {
  const asnBarcodeSvg = generateBarcodeSvg(data.asnRef, { height: 42, width: 1.7 });
  const boxBarcodeSvg = generateBarcodeSvg(data.boxBarcode);

  return `
    <style>${css}</style>
    <main>
      <div class="page">
        <section class="top-barcode">
          <div class="barcode">${boxBarcodeSvg}</div>
          <div class="ref">BOX BARCODE: <strong>${data.boxBarcode || "-"}</strong></div>
        </section>

        <section class="box-title">
          <div class="box-name">${data.boxName || "-"}</div>

          <div class="counts">
            <div class="count">
              <span class="label">SKU COUNT</span>
              <span class="value">${data.skuCount}</span>
            </div>
            <div class="count">
              <span class="label">SKU QTY</span>
              <span class="value">${data.skuQty}</span>
            </div>
          </div>
        </section>

        <footer>
          <div class="brand">
            <span class="logo">${logo}</span>
            <span class="company">GALINA EXPRESS</span>
          </div>

          <div class="asn">
            <div class="barcode">${asnBarcodeSvg}</div>
            <div class="ref">ASN REF: <strong>${data.asnRef}</strong></div>
          </div>
          <div></div>
        </footer>
      </div>
    </main>
  `;
}

import { css } from "./all-boxes.css";
import { logo } from "./logo";
import { generateBarcodeSvg } from "./barcode";

export type AllBoxesBarcodesData = {
  asnRef: string;
  boxes: Array<{
    boxName: string;
    boxBarcode: string;
  }>;
};

const ITEMS_PER_PAGE = 12;

export function AllBoxesBarcodesSheet(data: AllBoxesBarcodesData): string {
  const asnBarcodeSvg = generateBarcodeSvg(data.asnRef, { height: 42, width: 1.4, margin: 2 });

  const pages: string[] = [];
  for (let i = 0; i < data.boxes.length; i += ITEMS_PER_PAGE) {
    const chunk = data.boxes.slice(i, i + ITEMS_PER_PAGE);

    const rows = chunk
      .map((b, idx) => {
        const boxSvg = generateBarcodeSvg(b.boxBarcode, { height: 34, width: 1.25, margin: 2 });
        return `
          <div class="row">
            <div class="meta">
              <div class="meta-top">
                <div class="meta-left">
                  <div class="idx">${i + idx + 1}</div>
                  <div class="box-name">${b.boxName || "-"}</div>
                </div>
                <div class="box-code">${b.boxBarcode || "-"}</div>
              </div>
            </div>
            <div class="barcode">${boxSvg}</div>
          </div>
        `;
      })
      .join("");

    pages.push(`
      <div class="page-a4 ${i + ITEMS_PER_PAGE < data.boxes.length ? "page-break" : ""}">
        <header>
          <div class="brand">
            <span class="logo">${logo}</span>
            <span class="company">GALINA EXPRESS</span>
          </div>
          <div class="asn">
            <div class="barcode">${asnBarcodeSvg}</div>
            <div class="ref">ASN REF: <strong>${data.asnRef}</strong></div>
          </div>
        </header>

        <h1>
          <span>Boxes Barcodes</span>
          <span class="subtitle">${i + 1}-${Math.min(i + ITEMS_PER_PAGE, data.boxes.length)} / ${
            data.boxes.length
          }</span>
        </h1>

        <section class="list">
          ${rows}
        </section>
      </div>
    `);
  }

  return `
    <style>${css}</style>
    <main>
      ${pages.join("") || ""}
    </main>
  `;
}

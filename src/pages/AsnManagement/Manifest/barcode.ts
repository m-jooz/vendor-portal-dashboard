import JsBarcode from "jsbarcode";

export function generateBarcodeSvg(text: string): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  JsBarcode(svg, text, {
    format: "CODE128",
    width: 2,
    height: 55,
    displayValue: false,
    margin: 0,
  });
  return svg.outerHTML;
}

import JsBarcode from "jsbarcode";

export type BarcodeSvgOptions = {
  width?: number;
  height?: number;
  margin?: number;
  displayValue?: boolean;
};

export function generateBarcodeSvg(text: string, options: BarcodeSvgOptions = {}): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  JsBarcode(svg, text, {
    format: "CODE128",
    width: options.width ?? 2,
    height: options.height ?? 60,
    displayValue: options.displayValue ?? false,
    margin: options.margin ?? 0,
  });
  return svg.outerHTML;
}

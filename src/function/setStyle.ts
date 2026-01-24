export default function setStyle(variable: string, style: string) {
  document.documentElement.style.setProperty(variable, style);
}

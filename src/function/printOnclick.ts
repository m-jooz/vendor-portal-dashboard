export const handlePrintClick = (content: string) => {
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;

  if (!doc || !win) return;

  doc.write(content);

  setTimeout(() => {
    doc.close();
    win.print();
    document.body.removeChild(iframe);
  }, 1500);
};

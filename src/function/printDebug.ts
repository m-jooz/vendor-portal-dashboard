export const printDebug = (content: string) => {
  const win = window.open(
    "",
    "Title",
    "toolbar=no,location=no,directories=no,status=no,menubar=no,scrollbars=yes,resizable=yes,width=780,height=600,"
  );
  if (!win || !win.document.body) return;
  win.document.body.innerHTML = content;

  setTimeout(() => {
    // win.print();
  }, 2000);
};

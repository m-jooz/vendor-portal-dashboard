export const css = `
  :root{
    --primary-red:#d32f2f;
    --dark:#111827;
    --muted:#6b7280;
    --border:#e5e7eb;
    --bg:#f8fafc;
    --row:#ffffff;
    --row-alt:#f9fafb;
  }

  *{
    box-sizing:border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  body{
    margin:0;
    padding:0;
    font-family: 'Helvetica','Arial',sans-serif;
    background:#ccc;
    color: var(--dark);
  }

  .page-a4{
    background:#fff;
    width:210mm;
    height:297mm;
    margin: 5mm auto;
    padding: 8mm 8mm 10mm;
    position:relative;
    box-shadow:0 0 0.5cm rgba(0,0,0,0.25);
    display:flex;
    flex-direction:column;
    gap: 6mm;
  }

  header{
    display:flex;
    align-items:flex-start;
    justify-content:space-between;
    gap: 8mm;
    padding-bottom: 4mm;
    border-bottom: 1px solid var(--border);
  }

  .brand{
    display:flex;
    flex-direction:column;
    gap: 2mm;
  }

  .logo svg{
    width: 40mm;
    height:auto;
    display:block;
  }

  .company{
    font-weight: 900;
    color: var(--primary-red);
    letter-spacing: 0.6px;
    font-size: 12px;
  }

  .asn{
    text-align:right;
  }

  .barcode svg{
    display:block;
    max-width: 70mm;
    height:auto;
    margin-left:auto;
  }

  .ref{
    margin-top: 1mm;
    font-size: 10px;
    color: var(--muted);
  }

  .ref strong{ color: var(--dark); }

  h1{
    margin:0;
    font-size: 16px;
    color: var(--dark);
    display:flex;
    align-items:baseline;
    justify-content:space-between;
    gap: 6mm;
  }

  .subtitle{
    font-size: 10px;
    color: var(--muted);
    font-weight: 600;
  }

  .list{
    display:flex;
    flex-direction:column;
    flex: 1;
    align-content:start;
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow:hidden;
    background: var(--bg);
  }

  .row{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    gap: 2.5mm;
    padding: 3.5mm 4mm;
    border-bottom: 1px solid var(--border);
    page-break-inside: avoid;
    break-inside: avoid;
    background: var(--row);
  }

  .row:nth-child(even){
    background: var(--row-alt);
  }

  .row:last-child{
    border-bottom:none;
  }

  .meta{
    display:flex;
    flex-direction:column;
    gap: 1.2mm;
  }

  .meta-top{
    display:flex;
    align-items:flex-start;
    justify-content:space-between;
    gap: 4mm;
    width: 100%;
  }

  .meta-left{
    display:flex;
    align-items:flex-start;
    gap: 2.5mm;
    min-width: 0;
  }

  .idx{
    width: 6mm;
    height: 6mm;
    border-radius: 999px;
    background: #eef2ff;
    color: #4338ca;
    font-size: 10px;
    font-weight: 900;
    display:flex;
    align-items:center;
    justify-content:center;
    flex: none;
  }

  .box-name{
    font-size: 11px;
    font-weight: 900;
    color: var(--dark);
    line-height:1.1;
    word-break: break-word;
    min-width: 0;
  }

  .box-code{
    font-size: 9.5px;
    color: var(--muted);
    word-break: break-all;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    text-align:right;
    flex: none;
    max-width: 85mm;
  }

  .row .barcode{
    display:flex;
    justify-content:center;
    padding: 0.5mm 0 1mm;
  }

  .row .barcode svg{
    max-width: 175mm;
    height:auto;
    margin: 0 auto;
  }

  .page-break{
    page-break-after: always;
    break-after: page;
  }

  @media print{
    body{ background:none; }
    .page-a4{ margin:0; box-shadow:none; }
    @page{
      size: A4;
      margin: 0;
    }
  }
`;

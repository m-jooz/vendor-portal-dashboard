export const css = `
  :root{
    --primary-red:#d32f2f;
    --dark:#111827;
    --muted:#6b7280;
    --border:#e5e7eb;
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
  }

  /* Single-label page */
  .page{
    width:100mm;
    height:150mm;
    background:#fff;
    margin: 5mm auto;
    padding: 6mm;
    position:relative;
    box-shadow:0 0 0.5cm rgba(0,0,0,0.25);
    display:flex;
    flex-direction:column;
    gap: 6mm;
  }

  .barcode svg{
    max-width: 55mm;
    height:auto;
    display:block;
    margin-left:auto;
  }

  .top-barcode{
    border-bottom:1px solid var(--border);
    padding-bottom:4mm;
    display:flex;
    flex-direction:column;
    align-items:center;
    gap: 2mm;
  }

  .top-barcode .barcode svg{
    max-width: 80mm;
  }

  .ref{
    margin-top: 1mm;
    font-size: 9px;
    color: var(--muted);
  }

  .ref strong{ color: var(--dark); }

  .box-title{
    display:flex;
    flex-direction:column;
    gap:1mm;
    text-align:center;
  }

  .box-name{
    font-size: 16px;
    font-weight: 800;
    color: var(--dark);
    line-height:1.15;
    word-break: break-word;
  }

  .box-barcode-text{
    font-size: 10px;
    color: var(--muted);
  }

  .counts{
    margin-top: 1mm;
    display:grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow:hidden;
  }

  .count{
    padding: 4mm 3mm;
    text-align:center;
    border-right: 1px solid var(--border);
  }

  .count:last-child{ border-right:none; }

  .count .label{
    display:block;
    font-size: 9px;
    color: var(--muted);
    text-transform:uppercase;
    letter-spacing:0.4px;
    margin-bottom: 1mm;
  }

  .count .value{
    display:block;
    font-size: 18px;
    font-weight: 900;
    color: var(--dark);
  }

  .box-barcode{
    margin-top: 2mm;
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 4mm 3mm;
    display:flex;
    flex-direction:column;
    gap: 2mm;
    align-items:center;
  }

  .box-barcode .hint{
    font-size: 9px;
    color: var(--muted);
  }

  footer{
    margin-top:auto;
    display:grid;
    grid-template-columns: 1fr 1fr 1fr;
    align-items:end;
    gap: 6mm;
    border-top:1px solid var(--border);
    padding-top:4mm;
  }

  .brand{
    display:flex;
    flex-direction:column;
    gap:2mm;
    min-width: 34mm;
  }

  .brand .company{
    font-weight:800;
    color:var(--primary-red);
    letter-spacing:0.6px;
    font-size: 11px;
    line-height:1.1;
  }

  .logo svg{
    width: 34mm;
    height:auto;
    display:block;
  }

  .asn{
    text-align:center;
    flex: 1;
    display:flex;
    flex-direction:column;
    align-items:center;
  }

  .asn .barcode svg{
    max-width: 50mm;
  }

  @media print{
    body{ background:none; }
    .page{ margin:0; box-shadow:none; }
    @page{
      size: 100mm 150mm;
      margin: 0;
    }
  }
`;

export const css = `
  
 :root {
    --primary-red: #d32f2f;
    --dark-blue: #282c3f;
    --border-color: #e0e0e0;
}

* {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact; /* Forces colors to show in print */
}

body {
    background-color: #ccc;
    margin: 0;
    padding: 0;
    font-family: 'Helvetica', 'Arial', sans-serif;
}

/* A4 Container */
.page-a4 {
    background: white;
    width: 210mm;
    height: 297mm;
    display: block;
    margin: 5mm auto;
    padding: 10mm;
    position: relative;
    box-shadow: 0 0 0.5cm rgba(0,0,0,0.5);
}

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20mm;
}

.brand {
    color: var(--primary-red);
    font-weight: bold;
    font-size: 1.4rem;
}

.barcode-area {
    text-align: right;
}

.asn-number {
    font-size: 10px;
    margin: 4px 0 0 0;
}

h1 {
    font-size: 32px;
    margin: 0 0 10px 0;
}

.vendor-info {
    font-size: 13px;
    margin-bottom: 20px;
}

/* Summary Grid */
.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border: 1px solid var(--border-color);
    margin-bottom: 20px;
}

.stat-box {
    text-align: center;
    padding: 10px;
    border-right: 1px solid var(--border-color);
}

.stat-box:last-child { border-right: none; }

.stat-label {
    display: block;
    font-size: 10px;
    color: #666;
    margin-bottom: 4px;
}

.stat-value {
    font-weight: bold;
    font-size: 16px;
}

.highlight { color: var(--primary-red); }

/* Table Section */
.items-table {
    width: 100%;
    border-collapse: collapse;
}

.items-table th {
    background-color: var(--dark-blue);
    color: white;
    text-align: left;
    padding: 10px;
    font-size: 12px;
}

.items-table td {
    padding: 10px;
    border-bottom: 1px solid var(--border-color);
    font-size: 12px;
}

/* Barcode area */
.barcode-area svg {
    display: block;
    max-width: 55mm;
    height: auto;
}

/* Box header row inside items table */
.box-header-row td {
    background-color: #f0f4ff;
    font-size: 11px;
    color: #333;
    padding: 6px 10px;
    border-bottom: 1px solid #c8d0e0;
}

/* Category label in description */
.cat-label {
    color: #888;
    font-size: 10px;
}

/* Fixed Footer/Signatures */
.footer-group {
    position: absolute;
    bottom: 20mm;
    left: 20mm;
    right: 20mm;
}

.signature-section {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin-bottom: 5px;
}

.sig-box {
    border: 1px solid var(--border-color);
    padding: 10px;
    height: 35mm;
}

.highlight-border { border: 1.5px solid var(--primary-red); }

.sig-title {
    color: var(--primary-red);
    font-size: 11px;
    font-weight: bold;
    margin: 0 0 15px 0;
}

.sig-line {
    border-top: 1px solid #999;
    margin-top: 25px;
    font-size: 9px;
    text-align: center;
    color: #444;
}

/* Vendor name footer strip */
.vendor-footer {
    display: flex;
    align-items: center;
    gap: 6px;
    border-top: 1px solid var(--border-color);
    padding: 5px 0;
    margin-bottom: 4px;
}

.vendor-footer-label {
    font-size: 10px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.vendor-footer-name {
    font-size: 12px;
    font-weight: bold;
    color: var(--dark-blue);
}

.page-counter {
    text-align: center;
    font-size: 10px;
    color: #888;
    margin: 0;
}

/* Print Specific Rules */
@media print {
    body { background: none; }
    .page-a4 {
        margin: 0;
        box-shadow: none;
    }
    @page {
        size: A4;
        margin: 0;
    }
}
 
`;

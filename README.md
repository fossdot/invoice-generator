# Invoice Generator

A React + Vite single-page app for creating invoices with a live preview and one-click PDF download.

**Privacy:** everything runs entirely in your browser — no invoice data is ever stored, logged, or sent to a server.

## Features

- Live, print-ready invoice preview that updates as you type
- Four themes (Classic, Minimal, Modern, Compact) — switch from the header dropdown
- Editable seller / client details, line items, tax, discount, amount paid, and notes
- Fields hidden from the invoice until you fill them in (due date, emails, tax, discount)
- Automatic subtotal / tax / discount / balance-due calculation (with credit-balance handling)
- Download as a small, multi-page-aware PDF (`jsPDF` + `html2canvas`, fixed-width capture)

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Project structure

```
src/
├─ App.jsx                    # state + layout, wires form ↔ preview, PDF download
├─ components/
│  ├─ InvoiceForm.jsx         # editable form (details, parties, line items, totals)
│  └─ InvoicePreview.jsx      # styled, PDF-captured invoice document
└─ utils/
   ├─ totals.js               # subtotal / tax / discount math + money formatting
   └─ pdf.js                  # DOM → A4 PDF (multi-page aware)
```

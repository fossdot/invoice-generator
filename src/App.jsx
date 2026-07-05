import { useRef, useState } from 'react'
import InvoiceForm from './components/InvoiceForm.jsx'
import InvoicePreview from './components/InvoicePreview.jsx'
import { downloadInvoicePdf } from './utils/pdf.js'

const today = new Date().toISOString().slice(0, 10)

const initialInvoice = {
  number: '1',
  date: today,
  dueDate: '',
  currency: '₹',
  from: { name: '', address: '', email: '' },
  to: { name: '', address: '', email: '' },
  items: [{ id: 1, description: '', quantity: 1, rate: 0 }],
  taxRate: 0,
  discount: 0,
  amountPaid: 0,
  notes: '',
}

const REPO_URL = 'https://github.com/fossdot/invoice-generator'

const THEMES = [
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern' },
  { id: 'fossunited', label: 'FOSS United' },
  { id: 'bodhya', label: 'Bodhya Bihar' },
]

export default function App() {
  const [invoice, setInvoice] = useState(initialInvoice)
  const [theme, setTheme] = useState('classic')
  const [downloading, setDownloading] = useState(false)
  const previewRef = useRef(null)

  const handleDownload = async () => {
    setDownloading(true)
    try {
      await downloadInvoicePdf(previewRef.current, `Invoice-${invoice.number || 'draft'}.pdf`)
    } catch (err) {
      console.error(err)
      alert('Could not generate PDF: ' + err.message)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Invoice Generator</h1>
        <div className="app__headerActions">
          <button className="btn btn--primary" onClick={handleDownload} disabled={downloading}>
            {downloading ? 'Generating…' : 'Download PDF'}
          </button>
          <p className="app__privacyNote">
            <strong>Privacy:</strong> everything runs entirely in your browser — no invoice data
            is ever stored, logged, or sent to a server.
          </p>
        </div>
      </header>
      <div className="app__body">
        <section className="panel panel--form">
          <InvoiceForm
            invoice={invoice}
            onChange={setInvoice}
            theme={theme}
            themes={THEMES}
            onThemeChange={setTheme}
          />
        </section>
        <section className="panel panel--preview">
          <InvoicePreview ref={previewRef} invoice={invoice} theme={theme} />
        </section>
      </div>
      <footer className="app__footer">
        <p>
          Your data never leaves this page — nothing is stored or sent to any server.
          The invoice is generated entirely in your browser.
        </p>
        <p>
          Free &amp; open source —{' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            view the code on GitHub
          </a>
          .
        </p>
      </footer>
    </div>
  )
}

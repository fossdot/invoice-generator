import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

const A4_WIDTH = 595.28 // pt
const A4_HEIGHT = 841.89 // pt
const MARGIN = 28 // pt — breathing room so content isn't flush to the page edge
const CAPTURE_WIDTH = 760 // px — matches .invoice max-width; fixed so PDF resolution
// doesn't depend on the on-screen (viewport) width.

// Render a DOM node to an A4 PDF and trigger a download. The node is captured at a
// fixed width for deterministic resolution, then sliced into margined pages.
export async function downloadInvoicePdf(node, filename = 'invoice.pdf') {
  if (!node) throw new Error('Nothing to render')

  // Pin the width during capture so output is identical on any screen size.
  const prevWidth = node.style.width
  node.style.width = `${CAPTURE_WIDTH}px`

  // Themes can tint the whole invoice (e.g. cream); paint the PDF pages the same
  // color so the margins and any space past the content don't show up white.
  const bgMatch = getComputedStyle(node).backgroundColor.match(/\d+/g)
  const [bgR, bgG, bgB] =
    bgMatch && bgMatch.length >= 3 ? bgMatch.slice(0, 3).map(Number) : [255, 255, 255]

  let canvas
  try {
    canvas = await html2canvas(node, {
      scale: 2,
      useCORS: true,
      backgroundColor: `rgb(${bgR}, ${bgG}, ${bgB})`,
      width: CAPTURE_WIDTH,
      windowWidth: CAPTURE_WIDTH,
      onclone: (doc) => {
        // html2canvas can't measure the -apple-system/BlinkMacSystemFont stack
        // and collapses word spaces; capture with a concrete font instead.
        const clone = doc.querySelector('.invoice')
        if (clone) clone.style.fontFamily = "'Helvetica Neue', Helvetica, Arial, sans-serif"
      },
    })
  } finally {
    node.style.width = prevWidth
  }

  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const contentWidth = A4_WIDTH - MARGIN * 2
  const contentHeight = A4_HEIGHT - MARGIN * 2

  // How many source pixels of the canvas map onto one page's content area.
  const pageSlicePx = Math.floor((canvas.width * contentHeight) / contentWidth)

  let renderedPx = 0
  let page = 0
  while (renderedPx < canvas.height) {
    const sliceHeightPx = Math.min(pageSlicePx, canvas.height - renderedPx)

    // Copy just this page's slice into a temp canvas so each page gets its own
    // image placed inside the margin box (no edge-to-edge bleed, no shared tall image).
    const slice = document.createElement('canvas')
    slice.width = canvas.width
    slice.height = sliceHeightPx
    slice
      .getContext('2d')
      .drawImage(canvas, 0, renderedPx, canvas.width, sliceHeightPx, 0, 0, canvas.width, sliceHeightPx)

    const sliceImgHeight = (sliceHeightPx * contentWidth) / canvas.width
    if (page > 0) pdf.addPage()
    pdf.setFillColor(bgR, bgG, bgB)
    pdf.rect(0, 0, A4_WIDTH, A4_HEIGHT, 'F')
    // High-quality JPEG keeps text crisp at this resolution while keeping the
    // file small enough to email (lossless PNG produced ~9 MB/page).
    pdf.addImage(slice.toDataURL('image/jpeg', 0.95), 'JPEG', MARGIN, MARGIN, contentWidth, sliceImgHeight)

    renderedPx += sliceHeightPx
    page += 1
  }

  pdf.save(filename)
}

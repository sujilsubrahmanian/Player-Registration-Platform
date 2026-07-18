import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import PptxGenJS from 'pptxgenjs'
import { CARD_WIDTH, CARD_HEIGHT } from '../components/PlayerCardTemplate'

/** Rasterizes a rendered card DOM node into a JPEG data URL. */
async function captureCard(node) {
  const canvas = await html2canvas(node, {
    useCORS: true,
    scale: 2, // higher-res export
    backgroundColor: null,
  })
  return canvas.toDataURL('image/jpeg', 0.92)
}

/**
 * Builds a PDF with one full-bleed page per player, in the order given.
 * `cardNodes` is a Map of playerId -> DOM node (rendered off-screen).
 */
export async function exportPlayersAsPDF(players, cardNodes, fileNamePrefix) {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [CARD_WIDTH, CARD_HEIGHT],
  })

  for (let i = 0; i < players.length; i++) {
    const node = cardNodes.get(players[i].id)
    if (!node) continue
    const imgData = await captureCard(node)
    if (i > 0) pdf.addPage([CARD_WIDTH, CARD_HEIGHT], 'landscape')
    pdf.addImage(imgData, 'JPEG', 0, 0, CARD_WIDTH, CARD_HEIGHT)
  }

  pdf.save(`${fileNamePrefix}-player-cards.pdf`)
}

/**
 * Builds a PPTX with one full-bleed slide per player, in the order given.
 */
export async function exportPlayersAsPPTX(players, cardNodes, fileNamePrefix) {
  const pptx = new PptxGenJS()
  pptx.defineLayout({ name: 'PLAYER_CARD', width: 13.333, height: 7.5 })
  pptx.layout = 'PLAYER_CARD'

  for (const player of players) {
    const node = cardNodes.get(player.id)
    if (!node) continue
    const imgData = await captureCard(node)
    const slide = pptx.addSlide()
    slide.addImage({ data: imgData, x: 0, y: 0, w: 13.333, h: 7.5 })
  }

  await pptx.writeFile({ fileName: `${fileNamePrefix}-player-cards.pptx` })
}

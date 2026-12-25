/**
 * cardExport.ts
 * High-resolution PNG export (from a flat off-screen DOM node so 3D tilt,
 * perspective, and glass blur never break the image), sample CSV download,
 * and batch ZIP export powered by JSZip.
 */

import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import {
  SAMPLE_CSV_TEMPLATE,
  buildExportFileName,
  getCardDimensions,
  type CardSide,
  type StudioCardData,
} from './studioLogic.ts';

function triggerDownload(blobOrUrl: Blob | string, filename: string) {
  const link = document.createElement('a');
  const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (typeof blobOrUrl !== 'string') {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function renderFlatNodeToPngBlob(
  element: HTMLElement,
  data: StudioCardData,
  scale = 3
): Promise<Blob> {
  const dims = getCardDimensions(data.orientation);
  const canvas = await html2canvas(element, {
    width: dims.width,
    height: dims.height,
    scrollX: 0,
    scrollY: 0,
    windowWidth: 1200,
    windowHeight: 900,
    scale,
    backgroundColor: null,
    useCORS: true,
    onclone: (doc) => {
      const target = doc.getElementById(element.id);
      if (target && target.parentElement) {
        const portal = target.closest('.export-portal') as HTMLElement | null;
        if (portal) {
          portal.style.position = 'fixed';
          portal.style.left = '0';
          portal.style.top = '0';
          portal.style.opacity = '1';
          portal.style.pointerEvents = 'none';
          portal.style.transform = 'none';
        }
      }
    },
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not generate PNG image.'));
    }, 'image/png');
  });
}

export async function downloadCardSidePng(
  element: HTMLElement,
  data: StudioCardData,
  side: CardSide
): Promise<void> {
  const blob = await renderFlatNodeToPngBlob(element, data, 3);
  const filename = `${buildExportFileName(data, side)}.png`;
  triggerDownload(blob, filename);
}

export function downloadSampleCsv(): void {
  const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, 'identia-sample-batch.csv');
}

export async function buildAndDownloadBatchZip(
  cards: StudioCardData[],
  renderCardFront: (card: StudioCardData, idx: number) => Promise<HTMLElement>,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i];
    const node = await renderCardFront(card, i);
    const blob = await renderFlatNodeToPngBlob(node, card, 2);
    zip.file(`${buildExportFileName(card, 'front')}.png`, blob);
    onProgress?.(i + 1, cards.length);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, 'identia-batch-cards.zip');
}

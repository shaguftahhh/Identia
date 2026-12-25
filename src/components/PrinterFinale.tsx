/**
 * PrinterFinale.tsx
 * Animated studio printer slot that slides the finished card out with a brief
 * confetti burst and presents crisp Download / Print / Save actions.
 */

import { useEffect, useState } from 'react';
import { Bookmark, Check, Download, Printer, X } from 'lucide-react';
import { FlatCardFace } from './FlatCardFace.tsx';
import { getCardDimensions, type CardSide, type StudioCardData } from '../utils/studioLogic.ts';

interface PrinterFinaleProps {
  isOpen: boolean;
  data: StudioCardData;
  onClose: () => void;
  onDownloadSide: (side: CardSide) => Promise<void>;
  onPrintBoth: () => void;
  onSaveCard: () => void;
}

const CONFETTI_COLORS = ['#3D7BFF', '#5CE1C6', '#FFFFFF', '#FF8A4C', '#9EC0FF'];

export function PrinterFinale({
  isOpen,
  data,
  onClose,
  onDownloadSide,
  onPrintBoth,
  onSaveCard,
}: PrinterFinaleProps) {
  const [downloading, setDownloading] = useState<CardSide | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSavedNotice(false);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const dims = getCardDimensions(data.orientation);
  const previewScale = data.orientation === 'landscape' ? 0.64 : 0.56;

  const handleDownload = async (side: CardSide) => {
    setDownloading(side);
    setStatusMessage(null);
    try {
      await onDownloadSide(side);
      setStatusMessage(`${side === 'front' ? 'Front' : 'Back'} PNG downloaded.`);
    } catch {
      setStatusMessage('Could not export that image. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const handleSave = () => {
    onSaveCard();
    setSavedNotice(true);
    setStatusMessage('Saved to My cards in this browser.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030612]/78 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Your ID is ready"
      onClick={onClose}
    >
      <div
        className="glass-panel relative flex w-full max-w-xl flex-col items-center overflow-hidden rounded-3xl border border-white/15 bg-[#09122A]/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle CSS confetti burst */}
        <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => {
            const angle = (i - 8.5) * 14;
            const spread = (i % 2 === 0 ? 1 : -1) * (20 + (i * 11) % 90);
            return (
              <span
                key={i}
                className="printer-confetti"
                style={{
                  backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  '--tx': `${spread}px`,
                  '--ty': `${-70 - (i % 4) * 28}px`,
                  '--rot': `${angle * 4}deg`,
                  animationDelay: `${(i % 5) * 55}ms`,
                } as React.CSSProperties}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
          aria-label="Close print finale"
        >
          <X size={18} />
        </button>

        <h2 className="font-display text-2xl font-bold text-[#F4F7FF] text-center">
          Your ID is printed
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#9AAAD0] text-center">
          Export crisp flat PNGs or print both sides at exact {dims.printWidthMm} × {dims.printHeightMm} mm.
        </p>

        {/* Animated printer slot + emerging card */}
        <div className="mt-5 flex flex-col items-center w-full">
          <div
            className="relative z-10 h-5 w-72 sm:w-80 rounded-full border border-white/20"
            style={{
              background: 'linear-gradient(180deg, #1E2945 0%, #091024 65%, #03060F 100%)',
              boxShadow: '0 10px 24px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
          >
            <div className="mx-auto mt-2 h-1.5 w-60 sm:w-68 rounded-full bg-[#02040A] shadow-inner" />
          </div>

          <div
            className="relative overflow-hidden flex justify-center w-full pt-1"
            style={{ height: `${Math.round(dims.height * previewScale) + 20}px` }}
          >
            <div
              className="printer-card-slide"
              style={{
                width: `${Math.round(dims.width * previewScale)}px`,
                height: `${Math.round(dims.height * previewScale)}px`,
              }}
            >
              <div
                style={{
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                  width: `${dims.width}px`,
                  height: `${dims.height}px`,
                }}
              >
                <FlatCardFace data={data} side="front" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="mt-4 grid w-full grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownload('front')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#3D7BFF] px-4 text-sm font-semibold text-white hover:bg-[#5690FF] disabled:opacity-60 cursor-pointer"
          >
            <Download size={16} />
            {downloading === 'front' ? 'Exporting…' : 'Download Front PNG'}
          </button>
          <button
            type="button"
            disabled={downloading !== null}
            onClick={() => handleDownload('back')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 text-sm font-semibold text-[#F4F7FF] hover:bg-white/14 disabled:opacity-60 cursor-pointer"
          >
            <Download size={16} />
            {downloading === 'back' ? 'Exporting…' : 'Download Back PNG'}
          </button>
          <button
            type="button"
            onClick={onPrintBoth}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
          >
            <Printer size={16} />
            Print both sides
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#5CE1C6]/35 bg-[#5CE1C6]/15 px-4 text-sm font-semibold text-[#BFFAF0] hover:bg-[#5CE1C6]/25 cursor-pointer"
          >
            {savedNotice ? <Check size={16} /> : <Bookmark size={16} />}
            {savedNotice ? 'Saved to My cards' : 'Save to My cards'}
          </button>
        </div>

        {statusMessage && (
          <p role="status" className="mt-3 text-xs font-medium text-[#5CE1C6]">
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * SavedCardsDrawer.tsx
 * Browser-local "My cards" drawer (edit, duplicate, delete) plus Batch CSV -> ZIP mode.
 */

import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Copy,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  STUDIO_DESIGNS,
  getInitials,
  parseBatchCsv,
  type CsvParseResult,
  type SavedStudioCard,
  type StudioCardData,
} from '../utils/studioLogic.ts';
import { downloadSampleCsv } from '../utils/cardExport.ts';

interface SavedCardsDrawerProps {
  isOpen: boolean;
  savedCards: SavedStudioCard[];
  currentCard: StudioCardData;
  onClose: () => void;
  onLoad: (card: StudioCardData) => void;
  onDuplicate: (entry: SavedStudioCard) => void;
  onDelete: (id: string) => void;
  onExportBatchZip: (cards: StudioCardData[], onProgress: (done: number, total: number) => void) => Promise<void>;
}

export function SavedCardsDrawer({
  isOpen,
  savedCards,
  currentCard,
  onClose,
  onLoad,
  onDuplicate,
  onDelete,
  onExportBatchZip,
}: SavedCardsDrawerProps) {
  const [tab, setTab] = useState<'saved' | 'batch'>('saved');
  const [csvResult, setCsvResult] = useState<CsvParseResult | null>(null);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseBatchCsv(text, {
        design: currentCard.design,
        orientation: currentCard.orientation,
        tagline: currentCard.tagline,
      });
      setCsvResult(result);
      setBatchStatus(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleBatchDownload = async () => {
    if (!csvResult || csvResult.cards.length === 0 || isExporting) return;
    setIsExporting(true);
    setBatchStatus(`Preparing 0 of ${csvResult.cards.length} cards…`);
    try {
      await onExportBatchZip(csvResult.cards, (done, total) => {
        setBatchStatus(`Rendering ${done} of ${total} cards…`);
      });
      setBatchStatus(`Downloaded ${csvResult.cards.length} cards as ZIP.`);
    } catch {
      setBatchStatus('Could not export the batch ZIP. Try fewer rows or reload the page.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#030612]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="My cards"
      onClick={onClose}
    >
      <div
        className="glass-panel flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#09122A]/95 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F4F7FF]">My cards</h2>
            <p className="text-xs text-[#9AAAD0]">Stored privately in this browser</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
            aria-label="Close My cards drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Tabs */}
        <div className="mt-4 flex rounded-xl bg-[#050A18]/65 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'saved'
                ? 'bg-[#3D7BFF]/25 text-[#F4F7FF]'
                : 'text-[#9AAAD0] hover:text-white'
            }`}
          >
            Saved ({savedCards.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('batch')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'batch'
                ? 'bg-[#3D7BFF]/25 text-[#F4F7FF]'
                : 'text-[#9AAAD0] hover:text-white'
            }`}
          >
            Batch CSV
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {tab === 'saved' ? (
            savedCards.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-[#9AAAD0]">
                  <FolderOpen size={22} />
                </span>
                <div className="font-display text-sm font-semibold text-[#F4F7FF]">
                  No saved cards yet
                </div>
                <p className="text-xs text-[#9AAAD0] max-w-xs leading-relaxed">
                  Click &ldquo;Save card&rdquo; anytime to keep versions in this browser for editing or duplicating later.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {savedCards.map((entry) => {
                  const p = STUDIO_DESIGNS[entry.data.design];
                  return (
                    <li
                      key={entry.id}
                      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#070D1F]/65 p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20"
                          style={{ background: p.headerBg }}
                        >
                          {entry.data.photoUrl ? (
                            <img
                              src={entry.data.photoUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-sm font-bold text-white">
                              {getInitials(entry.data.name)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-display text-sm font-semibold text-[#F4F7FF]">
                            {entry.data.name}
                          </div>
                          <div className="truncate text-xs text-[#9AAAD0]">
                            {entry.data.studentId} · {p.name}
                          </div>
                          <div className="text-[11px] text-[#7384AD] mt-0.5">
                            Saved {new Date(entry.savedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onLoad(entry.data);
                            onClose();
                          }}
                          className="flex-1 rounded-lg bg-[#3D7BFF]/25 px-3 py-1.5 text-xs font-semibold text-[#DCE8FF] hover:bg-[#3D7BFF]/40 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(entry)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#C8D5F5] hover:bg-white/10 cursor-pointer"
                          aria-label={`Duplicate ${entry.data.name}`}
                        >
                          <Copy size={12} />
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(entry.id)}
                          className="inline-flex items-center justify-center rounded-lg border border-rose-400/20 bg-rose-500/10 px-2.5 py-1.5 text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                          aria-label={`Delete ${entry.data.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-[#9AAAD0] leading-relaxed">
                Upload a CSV file to generate a whole class set using your active style ({STUDIO_DESIGNS[currentCard.design].name}, {currentCard.orientation}).
              </p>

              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleCsvUpload}
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3D7BFF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5690FF] cursor-pointer"
                >
                  <Upload size={14} />
                  Upload CSV
                </button>
                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
                >
                  <FileSpreadsheet size={14} />
                  Sample CSV
                </button>
              </div>

              {csvResult && (
                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#070D1F]/65 p-3.5">
                  <div className="text-xs font-semibold text-[#F4F7FF]">
                    {csvResult.cards.length} valid card{csvResult.cards.length === 1 ? '' : 's'} ready
                  </div>

                  {csvResult.errors.length > 0 && (
                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
                      <div className="text-[11px] font-semibold text-amber-200">
                        {csvResult.errors.length} row issue{csvResult.errors.length === 1 ? '' : 's'} to fix
                      </div>
                      <ul className="mt-1.5 flex flex-col gap-1 text-[11px] text-amber-100/90">
                        {csvResult.errors.map((err, i) => (
                          <li key={i}>{err.message}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {csvResult.cards.length > 0 && (
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={handleBatchDownload}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5CE1C6] px-4 py-2.5 text-xs font-bold text-[#070D1F] hover:brightness-105 disabled:opacity-60 cursor-pointer"
                    >
                      <Download size={14} />
                      {isExporting ? 'Building ZIP…' : `Download ${csvResult.cards.length} cards (ZIP)`}
                    </button>
                  )}

                  {batchStatus && (
                    <p className="text-xs text-[#9AAAD0]">{batchStatus}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

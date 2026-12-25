/**
 * PhotoEditor.tsx
 * Client-side photo uploader & interactive cropper (zoom, drag, rotate, brightness).
 * Photos never leave the browser. Outputs a crisp cropped PNG data URL.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, PointerEvent } from 'react';
import {
  RotateCcw,
  RotateCw,
  Sun,
  Trash2,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { validatePhotoFile } from '../utils/studioLogic.ts';

interface PhotoEditorProps {
  photoUrl: string | null;
  onChange: (dataUrl: string | null) => void;
}

const CROP_W = 252;
const CROP_H = 280;

export function PhotoEditor({ photoUrl, onChange }: PhotoEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [zoom, setZoom] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);

  // Restore editable image if user re-enters photo step with an already-saved photo
  useEffect(() => {
    if (photoUrl && !sourceImg) {
      const img = new Image();
      img.onload = () => setSourceImg(img);
      img.src = photoUrl;
    }
  }, [photoUrl, sourceImg]);

  // Render live crop onto visible preview canvas and emit crisp cropped data URL
  const renderCrop = useCallback(
    (img: HTMLImageElement, emit: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = 2;
      canvas.width = CROP_W * dpr;
      canvas.height = CROP_H * dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0D1633';
      ctx.fillRect(0, 0, CROP_W, CROP_H);

      // Compute cover scale so photo fills crop without stretching
      const isQuarterTurn = Math.abs(rotation) % 180 === 90;
      const effW = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
      const effH = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
      const coverScale = Math.max(CROP_W / effW, CROP_H / effH) * zoom;

      ctx.filter = `brightness(${brightness}%)`;
      ctx.translate(CROP_W / 2 + offsetX, CROP_H / 2 + offsetY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(
        img,
        -(img.naturalWidth * coverScale) / 2,
        -(img.naturalHeight * coverScale) / 2,
        img.naturalWidth * coverScale,
        img.naturalHeight * coverScale
      );
      ctx.restore();

      if (emit) {
        try {
          onChange(canvas.toDataURL('image/png'));
        } catch {
          // Canvas export failure fallback ignored
        }
      }
    },
    [zoom, offsetX, offsetY, rotation, brightness, onChange]
  );

  useEffect(() => {
    if (!sourceImg) return;
    renderCrop(sourceImg, true);
  }, [sourceImg, renderCrop]);

  const loadFile = (file: File) => {
    const validationError = validatePhotoFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onload = () => {
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
        setRotation(0);
        setBrightness(100);
        setSourceImg(img);
      };
      img.onerror = () => {
        setError('Could not read that image. Try another JPG or PNG file.');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!sourceImg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: offsetX,
      originY: offsetY,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    setOffsetX(drag.originX + (e.clientX - drag.startX));
    setOffsetY(drag.originY + (e.clientY - drag.startY));
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  const handleRemove = () => {
    setSourceImg(null);
    setError(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setBrightness(100);
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={fileInputRef}
        id="studio-photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileInput}
      />

      {!sourceImg ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer ${
            isDraggingFile
              ? 'border-[#5CE1C6] bg-[#5CE1C6]/10'
              : 'border-white/20 bg-[#070D1F]/45 hover:border-[#3D7BFF] hover:bg-[#3D7BFF]/10'
          }`}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#3D7BFF]/20 text-[#9EC0FF]">
            <Upload size={22} aria-hidden="true" />
          </span>
          <div>
            <div className="font-display text-sm font-semibold text-[#F4F7FF]">
              Upload your student photo
            </div>
            <div className="mt-1 text-xs text-[#9AAAD0]">
              Click to browse or drag &amp; drop · JPG, PNG, WebP · max 2 MB
            </div>
          </div>
        </button>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <div
              className="relative overflow-hidden rounded-2xl border border-white/20 shadow-xl"
              style={{ width: `${CROP_W}px`, height: `${CROP_H}px`, maxWidth: '100%' }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
                aria-label="Drag to reposition photo"
              />
            </div>
            <p className="text-[11px] text-[#9AAAD0]">
              Drag inside the frame to reposition your portrait.
            </p>
          </div>

          {/* Sliders */}
          <div className="grid gap-3 rounded-xl border border-white/10 bg-[#070D1F]/45 p-3.5">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
              <span className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <ZoomIn size={13} aria-hidden="true" />
                  Zoom
                </span>
                <span className="tabular-nums text-[#9AAAD0]">{Math.round(zoom * 100)}%</span>
              </span>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.02}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#3D7BFF]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
              <span className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Sun size={13} aria-hidden="true" />
                  Brightness
                </span>
                <span className="tabular-nums text-[#9AAAD0]">{brightness}%</span>
              </span>
              <input
                type="range"
                min={70}
                max={140}
                step={1}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[#3D7BFF]"
              />
            </label>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
                  aria-label="Rotate photo left"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Left
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
                  aria-label="Rotate photo right"
                >
                  <RotateCw size={14} aria-hidden="true" />
                  Right
                </button>
              </div>
              <span className="text-[11px] text-[#9AAAD0] tabular-nums">{rotation}°</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F4F7FF] hover:bg-white/10 cursor-pointer"
            >
              <Upload size={13} aria-hidden="true" />
              Replace photo
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 size={13} aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-100">
          {error}
        </p>
      )}
    </div>
  );
}

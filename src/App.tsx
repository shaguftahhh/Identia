/**
 * App.tsx — IDentia Studio
 * Full dark-studio Student ID Card experience:
 *  - Opening screen: hanging card drops in on its lanyard with "Create my ID"
 *  - Guided 4-step studio (You → Your course → Your photo → Your style)
 *  - Interactive client-side photo editor (zoom, drag, rotate, brightness)
 *  - Live 3D tilting & crisp non-merging two-sided flip card with holo foil
 *  - Direct click-to-edit on any card text with mint landing glow
 *  - Off-screen flat PNG export (front/back), 54×86mm two-sided print,
 *    "My cards" browser drawer (save, edit, duplicate, delete), Batch CSV → ZIP,
 *    and animated Printer Finale with confetti burst.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  FolderOpen,
  Printer,
  RectangleHorizontal,
  RectangleVertical,
  RotateCw,
} from 'lucide-react';
import QRCode from 'qrcode';
import { LanyardRig } from './components/LanyardRig.tsx';
import { StudioCard } from './components/StudioCard.tsx';
import { PhotoEditor } from './components/PhotoEditor.tsx';
import { FlatCardFace } from './components/FlatCardFace.tsx';
import { SavedCardsDrawer } from './components/SavedCardsDrawer.tsx';
import { PrinterFinale } from './components/PrinterFinale.tsx';
import {
  BLOOD_GROUPS,
  DESIGN_ORDER,
  GUIDED_STEPS,
  SAMPLE_STUDIO_DATA,
  STORAGE_DRAFT_CARD_KEY,
  STUDIO_DESIGNS,
  buildStudioQrPayload,
  getCardDimensions,
  loadSavedCards,
  persistSavedCards,
  sanitizeStudentId,
  validateStepFields,
  type CardSide,
  type DesignId,
  type EditableCardField,
  type GuidedStepId,
  type Orientation,
  type SavedStudioCard,
  type StudioCardData,
} from './utils/studioLogic.ts';
import { buildAndDownloadBatchZip, downloadCardSidePng } from './utils/cardExport.ts';

type AppMode = 'opening' | 'studio';

function getInitialMode(): AppMode {
  if (typeof window === 'undefined') return 'opening';
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? 'studio' : 'opening';
}

function loadDraftCard(): StudioCardData {
  if (typeof window === 'undefined') return SAMPLE_STUDIO_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_DRAFT_CARD_KEY);
    if (!raw) return SAMPLE_STUDIO_DATA;
    const parsed = JSON.parse(raw) as Partial<StudioCardData>;
    if (!parsed || typeof parsed !== 'object') return SAMPLE_STUDIO_DATA;
    return {
      ...SAMPLE_STUDIO_DATA,
      ...parsed,
      design: parsed.design && STUDIO_DESIGNS[parsed.design] ? parsed.design : SAMPLE_STUDIO_DATA.design,
      orientation: parsed.orientation === 'landscape' ? 'landscape' : 'portrait',
    };
  } catch {
    return SAMPLE_STUDIO_DATA;
  }
}

export default function App() {
  const [mode, setMode] = useState<AppMode>(getInitialMode);
  const [step, setStep] = useState<GuidedStepId>('you');
  const [card, setCard] = useState<StudioCardData>(loadDraftCard);
  const [side, setSide] = useState<CardSide>('front');
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isResting, setIsResting] = useState(true);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingCard, setIsDraggingCard] = useState(false);

  const [editingField, setEditingField] = useState<EditableCardField | null>(null);
  const [glowField, setGlowField] = useState<EditableCardField | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof StudioCardData, string>>>({});
  const [scale, setScale] = useState(1);

  const [savedCards, setSavedCards] = useState<SavedStudioCard[]>(loadSavedCards);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Temporary card rendered inside flat off-screen portal during Batch CSV → ZIP export
  const [batchRenderCard, setBatchRenderCard] = useState<{ data: StudioCardData; qr: string } | null>(null);

  const glowTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const palette = STUDIO_DESIGNS[card.design];
  const dims = getCardDimensions(card.orientation);
  const stepIndex = GUIDED_STEPS.findIndex((s) => s.id === step);
  const activeStep = GUIDED_STEPS[stepIndex];

  const strapHeight = mode === 'opening' ? 74 : 58;
  const totalRigHeight = strapHeight + 30 + dims.height + 12;

  // Persist current draft card in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DRAFT_CARD_KEY, JSON.stringify(card));
    } catch {
      // Ignore quota errors (e.g., very large photos)
    }
  }, [card]);

  // Responsive card scale for both opening and studio split workspace
  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (mode === 'opening') {
        const horiz = vw - 40;
        const vert = Math.max(260, vh - (vw < 640 ? 295 : 285));
        setScale(Math.min(1, Math.max(0.54, Math.min(horiz / dims.width, vert / totalRigHeight))));
      } else {
        const isStacked = vw <= 960;
        const horiz = isStacked ? vw - 48 : Math.min(vw * 0.52, 620);
        const vert = Math.max(280, isStacked ? Math.min(vh * 0.52, 460) : vh - 190);
        setScale(Math.min(1, Math.max(0.54, Math.min(horiz / dims.width, vert / totalRigHeight))));
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [dims.width, totalRigHeight, mode]);

  useEffect(() => {
    return () => {
      if (glowTimerRef.current !== null) window.clearTimeout(glowTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const triggerLandingGlow = useCallback((field: EditableCardField) => {
    setGlowField(field);
    if (glowTimerRef.current !== null) window.clearTimeout(glowTimerRef.current);
    glowTimerRef.current = window.setTimeout(() => setGlowField(null), 900);
  }, []);

  const updateField = <K extends keyof StudioCardData>(field: K, value: StudioCardData[K]) => {
    setCard((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    const editableKeys: string[] = [
      'name', 'studentId', 'course', 'year', 'collegeName',
      'tagline', 'validTill', 'email', 'phone', 'bloodGroup',
    ];
    if (editableKeys.includes(field)) {
      triggerLandingGlow(field as EditableCardField);
    }
  };

  const handleCommitInlineEdit = useCallback(
    (field: EditableCardField, value: string) => {
      setCard((prev) => ({ ...prev, [field]: value }));
      setEditingField(null);
      triggerLandingGlow(field);
    },
    [triggerLandingGlow]
  );

  const handleDesignChange = (design: DesignId) => {
    setCard((prev) => ({ ...prev, design }));
  };

  const handleOrientationChange = (orientation: Orientation) => {
    setEditingField(null);
    setCard((prev) => ({ ...prev, orientation }));
  };

  const handleToggleFlip = () => {
    setEditingField(null);
    setSide((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const goNextStep = () => {
    const stepErrors = validateStepFields(step, card);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    if (stepIndex < GUIDED_STEPS.length - 1) {
      const nextStep = GUIDED_STEPS[stepIndex + 1].id;
      setStep(nextStep);
      if (nextStep === 'photo' || nextStep === 'course') setSide('front');
    } else {
      setFinaleOpen(true);
    }
  };

  const goBackStep = () => {
    setErrors({});
    if (stepIndex > 0) {
      setStep(GUIDED_STEPS[stepIndex - 1].id);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    goNextStep();
  };

  // Save current card to browser localStorage drawer
  const handleSaveCard = useCallback(() => {
    const entry: SavedStudioCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      data: { ...card },
    };
    const next = [entry, ...savedCards];
    setSavedCards(next);
    const ok = persistSavedCards(next);
    showToast(ok ? 'Saved to My cards.' : 'Storage is full — try removing an old card or using a smaller photo.');
  }, [card, savedCards, showToast]);

  const handleDuplicateCard = (entry: SavedStudioCard) => {
    const copy: SavedStudioCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      data: {
        ...entry.data,
        name: `${entry.data.name} (Copy)`,
      },
    };
    const next = [copy, ...savedCards];
    setSavedCards(next);
    persistSavedCards(next);
    showToast('Card duplicated.');
  };

  const handleDeleteCard = (id: string) => {
    const next = savedCards.filter((c) => c.id !== id);
    setSavedCards(next);
    persistSavedCards(next);
    showToast('Card removed.');
  };

  const handleDownloadSide = async (targetSide: CardSide) => {
    const node = document.getElementById(targetSide === 'front' ? 'flat-export-front' : 'flat-export-back');
    if (!node) throw new Error('Export surface not ready.');
    await downloadCardSidePng(node, card, targetSide);
    showToast(`${targetSide === 'front' ? 'Front' : 'Back'} PNG downloaded.`);
  };

  const handlePrintBoth = () => {
    window.print();
  };

  const handleExportBatchZip = async (
    cards: StudioCardData[],
    onProgress: (done: number, total: number) => void
  ) => {
    await buildAndDownloadBatchZip(
      cards,
      async (batchCard) => {
        const qr = await QRCode.toDataURL(buildStudioQrPayload(batchCard), {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 240,
          color: { dark: '#0A1429', light: '#FFFFFF' },
        });
        setBatchRenderCard({ data: batchCard, qr });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 40))));
        const node = document.getElementById('flat-export-batch');
        if (!node) throw new Error('Batch export node missing');
        return node;
      },
      onProgress
    );
    setBatchRenderCard(null);
  };

  // Gentle 3D tilt + spring-back lanyard pull physics
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragOriginRef.current) {
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      if (Math.hypot(dx, dy) > 6) dragOriginRef.current.moved = true;
      setDragOffset({
        x: Math.max(-72, Math.min(72, dx * 0.55)),
        y: Math.max(-24, Math.min(48, dy * 0.45)),
      });
      return;
    }
    if (editingField) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setIsResting(false);
    setTilt({
      x: Math.max(-1, Math.min(1, normX)),
      y: Math.max(-1, Math.min(1, normY)),
    });
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (editingField) return;
    const target = e.target as HTMLElement;
    if (target.closest('.card-editable') || target.closest('.card-inline-input')) return;
    dragOriginRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setIsDraggingCard(true);
  };

  const handlePointerUp = () => {
    dragOriginRef.current = null;
    setIsDraggingCard(false);
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerLeave = () => {
    dragOriginRef.current = null;
    setIsDraggingCard(false);
    setDragOffset({ x: 0, y: 0 });
    setIsResting(true);
    setTilt({ x: 0, y: 0 });
  };

  const activeTilt = editingField ? { x: 0, y: 0 } : tilt;
  const rotateY = activeTilt.x * 11;
  const rotateX = -activeTilt.y * 9;
  const printScaleX = dims.printWidthMm / dims.width;

  const renderHangingCard = (interactiveCard: boolean) => (
    <div
      className="card-scale-frame"
      style={{
        width: `${Math.round(dims.width * scale)}px`,
        height: `${Math.round(totalRigHeight * scale)}px`,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          width: `${dims.width}px`,
        }}
      >
        <div className="lanyard-pendulum">
          <div className="lanyard-sway-layer">
            <div
              onPointerDown={interactiveCard ? handlePointerDown : undefined}
              onPointerMove={handlePointerMove}
              onPointerUp={interactiveCard ? handlePointerUp : undefined}
              onPointerLeave={handlePointerLeave}
              onPointerCancel={interactiveCard ? handlePointerUp : undefined}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingBottom: '12px',
                transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragOffset.x * -0.09}deg)`,
                transition: isDraggingCard
                  ? 'none'
                  : 'transform 680ms cubic-bezier(0.22, 1.35, 0.36, 1)',
              }}
            >
              <LanyardRig palette={palette} strapHeight={strapHeight} />

              <div
                className={`card-tilt-layer ${isResting || editingField ? 'is-resting' : ''}`}
                style={{
                  transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
              >
                <StudioCard
                  data={card}
                  side={side}
                  tilt={activeTilt}
                  editingField={editingField}
                  glowField={glowField}
                  interactive={interactiveCard}
                  onStartEdit={(field) => {
                    setIsResting(true);
                    setTilt({ x: 0, y: 0 });
                    setEditingField(field);
                  }}
                  onCommitEdit={handleCommitInlineEdit}
                  onCancelEdit={() => setEditingField(null)}
                  onToggleFlip={handleToggleFlip}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="studio-shell"
      style={{ '--card-glow': palette.glowColor } as React.CSSProperties}
    >
      <div className="studio-vignette" aria-hidden="true" />
      <div className="studio-spotlight studio-spotlight--ambient" aria-hidden="true" />

      {/* Top Studio Header */}
      <header className="studio-header">
        <button
          type="button"
          onClick={() => {
            setEditingField(null);
            setMode('opening');
          }}
          className="brand-mark-btn"
          aria-label="IDentia — Identity Studio Home"
        >
          <span className="brand-icon-shell" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="identia-logo-grad" x1="4" y1="3" x2="22" y2="23" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6AA2FF" />
                  <stop offset="55%" stopColor="#3D7BFF" />
                  <stop offset="100%" stopColor="#5CE1C6" />
                </linearGradient>
                <linearGradient id="identia-logo-foil" x1="7" y1="18" x2="19" y2="18" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#5CE1C6" />
                  <stop offset="100%" stopColor="#8AB8FF" />
                </linearGradient>
              </defs>
              {/* Die-cut pass silhouette */}
              <rect x="4.5" y="3" width="17" height="20" rx="4" stroke="url(#identia-logo-grad)" strokeWidth="1.9" fill="rgba(13,26,64,0.65)" />
              {/* Punch slot */}
              <rect x="10" y="5.5" width="6" height="1.8" rx="0.9" fill="url(#identia-logo-grad)" />
              {/* Avatar dot & shoulders */}
              <circle cx="13" cy="11.2" r="2.5" fill="#F4F7FF" />
              <path d="M9.2 16.4C9.7 14.8 11.2 14.2 13 14.2C14.8 14.2 16.3 14.8 16.8 16.4" stroke="#F4F7FF" strokeWidth="1.7" strokeLinecap="round" />
              {/* Bottom security foil line */}
              <rect x="8" y="18.8" width="10" height="1.9" rx="0.95" fill="url(#identia-logo-foil)" />
            </svg>
          </span>

          <span className="flex flex-col items-start">
            <span className="brand-wordmark-row">
              <span className="brand-text-id">ID</span>
              <span className="brand-text-entia">entia</span>
              <span className="brand-wordmark-dot" aria-hidden="true" />
            </span>
            <span className="brand-subline">Identity Studio</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          {mode === 'studio' && (
            <button
              type="button"
              onClick={handleSaveCard}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 text-xs font-semibold text-[#F4F7FF] hover:bg-white/12 cursor-pointer"
            >
              <Bookmark size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Save card</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D1633]/75 px-3 text-xs font-semibold text-[#F4F7FF] hover:bg-white/12 cursor-pointer"
          >
            <FolderOpen size={14} aria-hidden="true" />
            <span>My cards</span>
            {savedCards.length > 0 && (
              <span className="ml-0.5 rounded-md bg-[#3D7BFF]/35 px-1.5 py-0.5 text-[10px] font-bold text-[#DCE8FF] tabular-nums">
                {savedCards.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* OPENING SCREEN */}
      {mode === 'opening' ? (
        <main className="studio-stage studio-stage--opening" style={{ marginTop: '-54px' }}>
          {renderHangingCard(false)}

          <section
            className="opening-copy-enter mt-5 flex flex-col items-center text-center max-w-xl px-4"
            aria-label="Welcome to IDentia"
          >
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F7FF] leading-[1.12]">
              Your campus identity, made on stage.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#9AAAD0] max-w-md leading-relaxed">
              Fill four quick steps, crop your photo, flip to verify the back, and save or print at exact ID size.
            </p>
            <button
              type="button"
              onClick={() => {
                setStep('you');
                setMode('studio');
              }}
              className="studio-cta mt-6"
            >
              <span>Create my ID</span>
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </section>
        </main>
      ) : (
        /* GUIDED STUDIO WORKSPACE */
        <main className="studio-workspace">
          {/* LEFT: Frosted-Glass Guided Steps Panel */}
          <form onSubmit={handleFormSubmit} className="glass-panel studio-form-panel" noValidate>
            {/* Step Progress Tabs */}
            <nav aria-label="Card creation steps" className="grid grid-cols-4 gap-1.5 rounded-xl bg-[#050A18]/60 p-1 border border-white/10">
              {GUIDED_STEPS.map((s, idx) => {
                const isActive = s.id === step;
                const isDone = idx < stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setStep(s.id);
                    }}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#3D7BFF] text-white shadow-sm'
                        : isDone
                          ? 'bg-[#5CE1C6]/15 text-[#BFFAF0] hover:bg-[#5CE1C6]/25'
                          : 'text-[#9AAAD0] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isDone && <Check size={11} aria-hidden="true" />}
                    <span className="truncate">{s.label}</span>
                  </button>
                );
              })}
            </nav>

            <div>
              <h1 className="font-display text-xl font-bold text-[#F4F7FF]">
                {activeStep.title}
              </h1>
              <p className="mt-1 text-xs text-[#9AAAD0] leading-relaxed">
                {activeStep.subtitle}
              </p>
            </div>

            {/* STEP 1: YOU */}
            {step === 'you' && (
              <div className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>Full name</span>
                  <input
                    type="text"
                    className="studio-input"
                    placeholder="Maya Lin"
                    value={card.name}
                    aria-invalid={!!errors.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    onFocus={() => setSide('front')}
                  />
                  {errors.name && <span role="alert" className="text-[11px] text-rose-300">{errors.name}</span>}
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>Campus email</span>
                  <input
                    type="email"
                    className="studio-input"
                    placeholder="maya.lin@northstar.edu"
                    value={card.email}
                    aria-invalid={!!errors.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onFocus={() => setSide('back')}
                  />
                  {errors.email && <span role="alert" className="text-[11px] text-rose-300">{errors.email}</span>}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                    <span>Phone (back only)</span>
                    <input
                      type="tel"
                      className="studio-input"
                      placeholder="+1 (415) 555-0194"
                      value={card.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      onFocus={() => setSide('back')}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                    <span>Blood group</span>
                    <select
                      className="studio-input cursor-pointer"
                      value={card.bloodGroup}
                      onChange={(e) => updateField('bloodGroup', e.target.value)}
                      onFocus={() => setSide('back')}
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg} className="bg-[#09122A] text-white">
                          {bg}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <p className="text-[11px] text-[#7384AD]">
                  Tip: Phone and blood group appear only on the back and are never encoded in the QR code.
                </p>
              </div>
            )}

            {/* STEP 2: YOUR COURSE */}
            {step === 'course' && (
              <div className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>College / University</span>
                  <input
                    type="text"
                    className="studio-input"
                    placeholder="Northstar Institute of Technology"
                    value={card.collegeName}
                    aria-invalid={!!errors.collegeName}
                    onChange={(e) => updateField('collegeName', e.target.value)}
                    onFocus={() => setSide('front')}
                  />
                  {errors.collegeName && <span role="alert" className="text-[11px] text-rose-300">{errors.collegeName}</span>}
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>Tagline</span>
                  <input
                    type="text"
                    className="studio-input"
                    placeholder="Make what matters"
                    value={card.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    onFocus={() => setSide('front')}
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>Course / Degree</span>
                  <input
                    type="text"
                    className="studio-input"
                    placeholder="B.Des Interaction Design"
                    value={card.course}
                    aria-invalid={!!errors.course}
                    onChange={(e) => updateField('course', e.target.value)}
                    onFocus={() => setSide('front')}
                  />
                  {errors.course && <span role="alert" className="text-[11px] text-rose-300">{errors.course}</span>}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                    <span>Student ID</span>
                    <input
                      type="text"
                      className="studio-input uppercase"
                      placeholder="IDT-2026-0418"
                      value={card.studentId}
                      aria-invalid={!!errors.studentId}
                      onChange={(e) => updateField('studentId', sanitizeStudentId(e.target.value))}
                      onFocus={() => setSide('front')}
                    />
                    {errors.studentId && <span role="alert" className="text-[11px] text-rose-300">{errors.studentId}</span>}
                  </label>

                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                    <span>Year</span>
                    <input
                      type="text"
                      className="studio-input"
                      placeholder="Year 3"
                      value={card.year}
                      onChange={(e) => updateField('year', e.target.value)}
                      onFocus={() => setSide('front')}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#C8D5F5]">
                  <span>Valid till</span>
                  <input
                    type="month"
                    className="studio-input"
                    value={card.validTill}
                    onChange={(e) => updateField('validTill', e.target.value)}
                    onFocus={() => setSide('front')}
                  />
                </label>
              </div>
            )}

            {/* STEP 3: YOUR PHOTO */}
            {step === 'photo' && (
              <PhotoEditor
                photoUrl={card.photoUrl}
                onChange={(url) => {
                  setSide('front');
                  setCard((prev) => ({ ...prev, photoUrl: url }));
                }}
              />
            )}

            {/* STEP 4: YOUR STYLE & EXPORT */}
            {step === 'style' && (
              <div className="flex flex-col gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#9AAAD0] mb-2.5">
                    Studio finish — {palette.name}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DESIGN_ORDER.map((id) => {
                      const d = STUDIO_DESIGNS[id];
                      const selected = card.design === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={selected}
                          aria-label={d.name}
                          onClick={() => handleDesignChange(id)}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#5CE1C6] bg-[#5CE1C6]/12'
                              : 'border-white/10 bg-[#070D1F]/50 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="h-7 w-7 rounded-full border border-white/25 shadow-inner"
                            style={{ background: d.swatch }}
                          />
                          <span className="text-[11px] font-medium text-[#F4F7FF]">{d.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#9AAAD0] mb-2">
                    Orientation
                  </div>
                  <div className="dock-segment w-full" role="group" aria-label="Card orientation">
                    <button
                      type="button"
                      className="dock-segment-btn flex-1 justify-center"
                      aria-pressed={card.orientation === 'portrait'}
                      onClick={() => handleOrientationChange('portrait')}
                    >
                      <RectangleVertical size={15} aria-hidden="true" />
                      <span>Portrait</span>
                    </button>
                    <button
                      type="button"
                      className="dock-segment-btn flex-1 justify-center"
                      aria-pressed={card.orientation === 'landscape'}
                      onClick={() => handleOrientationChange('landscape')}
                    >
                      <RectangleHorizontal size={15} aria-hidden="true" />
                      <span>Landscape</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleToggleFlip}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 text-xs font-semibold text-[#F4F7FF] hover:bg-white/12 cursor-pointer"
                  >
                    <RotateCw size={14} aria-hidden="true" />
                    {side === 'front' ? 'View back' : 'View front'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCard}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#5CE1C6]/35 bg-[#5CE1C6]/12 text-xs font-semibold text-[#BFFAF0] hover:bg-[#5CE1C6]/22 cursor-pointer"
                  >
                    <Bookmark size={14} aria-hidden="true" />
                    Save to My cards
                  </button>
                </div>
              </div>
            )}

            {/* Step Footer Navigation */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={goBackStep}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-medium text-[#C8D5F5] hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back
              </button>

              {step === 'style' ? (
                <button
                  type="submit"
                  className="studio-cta flex-1 !min-h-[44px] !text-sm !px-5"
                >
                  <Printer size={16} aria-hidden="true" />
                  <span>Print my ID</span>
                </button>
              ) : (
                <button
                  type="submit"
                  className="studio-cta flex-1 !min-h-[44px] !text-sm !px-5"
                >
                  <span>Next: {GUIDED_STEPS[stepIndex + 1].label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          {/* RIGHT: Live Hanging Card Stage */}
          <section className="studio-stage-pane" aria-label="Live card preview">
            {renderHangingCard(true)}

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-[#9AAAD0]">
              <button
                type="button"
                onClick={handleToggleFlip}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0D1633]/75 px-3.5 py-2 text-xs font-medium text-[#F4F7FF] hover:bg-white/12 cursor-pointer"
                aria-label={side === 'front' ? 'Flip card to back' : 'Flip card to front'}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>{side === 'front' ? 'Flip to back' : 'Flip to front'}</span>
              </button>
              <span>Click any text to edit live · Drag to swing</span>
            </div>
          </section>
        </main>
      )}

      {/* Toast confirmation */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#5CE1C6]/35 bg-[#09122A]/95 px-4 py-2.5 text-xs font-semibold text-[#BFFAF0] shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}

      {/* Saved Cards & Batch CSV Drawer */}
      <SavedCardsDrawer
        isOpen={drawerOpen}
        savedCards={savedCards}
        currentCard={card}
        onClose={() => setDrawerOpen(false)}
        onLoad={(loaded) => {
          setCard(loaded);
          setMode('studio');
          showToast(`Loaded ${loaded.name}.`);
        }}
        onDuplicate={handleDuplicateCard}
        onDelete={handleDeleteCard}
        onExportBatchZip={handleExportBatchZip}
      />

      {/* Animated Printer Finale Modal */}
      <PrinterFinale
        isOpen={finaleOpen}
        data={card}
        onClose={() => setFinaleOpen(false)}
        onDownloadSide={handleDownloadSide}
        onPrintBoth={handlePrintBoth}
        onSaveCard={handleSaveCard}
      />

      {/* Hidden Flat Off-Screen Export Surface (no tilt, perspective, or glass blur) */}
      <div className="export-portal" aria-hidden="true">
        <FlatCardFace id="flat-export-front" data={card} side="front" />
        <FlatCardFace id="flat-export-back" data={card} side="back" />
        {batchRenderCard && (
          <FlatCardFace
            id="flat-export-batch"
            data={batchRenderCard.data}
            side="front"
            qrOverride={batchRenderCard.qr}
          />
        )}
      </div>

      {/* Two-Sided Print Sheet (exact 54×86mm portrait / 86×54mm landscape) */}
      <div className="print-sheet" aria-hidden="true">
        <div
          style={{
            width: `${dims.printWidthMm}mm`,
            height: `${dims.printHeightMm}mm`,
            overflow: 'hidden',
          }}
        >
          <div className="print-card-mm" style={{ transform: `scale(${printScaleX})`, width: `${dims.width}px`, height: `${dims.height}px` }}>
            <FlatCardFace data={card} side="front" />
          </div>
        </div>
        <div
          style={{
            width: `${dims.printWidthMm}mm`,
            height: `${dims.printHeightMm}mm`,
            overflow: 'hidden',
          }}
        >
          <div className="print-card-mm" style={{ transform: `scale(${printScaleX})`, width: `${dims.width}px`, height: `${dims.height}px` }}>
            <FlatCardFace data={card} side="back" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * StudioCard.tsx
 * Two-sided live ID card renderer supporting all 6 designs, Portrait & Landscape,
 * dynamic holographic foil strip, die-cut slot punch, QR verification badge
 * (strictly name, ID, course, and validity — no phone or DOB), and direct
 * click-to-edit text fields with a mint landing glow on commit.
 */

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import QRCode from 'qrcode';
import { RotateCw, ShieldCheck } from 'lucide-react';
import {
  STUDIO_DESIGNS,
  buildStudioQrPayload,
  computeFoilStyle,
  computeNameFontSize,
  formatValidDate,
  getCardDimensions,
  getInitials,
  sanitizeStudentId,
  type CardSide,
  type EditableCardField,
  type StudioCardData,
} from '../utils/studioLogic.ts';

interface StudioCardProps {
  data: StudioCardData;
  side: CardSide;
  tilt: { x: number; y: number };
  editingField: EditableCardField | null;
  glowField: EditableCardField | null;
  interactive?: boolean;
  onStartEdit: (field: EditableCardField) => void;
  onCommitEdit: (field: EditableCardField, value: string) => void;
  onCancelEdit: () => void;
  onToggleFlip: () => void;
}

interface InlineTextProps {
  field: EditableCardField;
  value: string;
  displayValue?: string;
  placeholder: string;
  editingField: EditableCardField | null;
  glowField: EditableCardField | null;
  interactive: boolean;
  style?: React.CSSProperties;
  ariaLabel: string;
  onStartEdit: (field: EditableCardField) => void;
  onCommitEdit: (field: EditableCardField, value: string) => void;
  onCancelEdit: () => void;
}

function InlineEditableText({
  field,
  value,
  displayValue,
  placeholder,
  editingField,
  glowField,
  interactive,
  style,
  ariaLabel,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
}: InlineTextProps) {
  const isEditing = editingField === field;
  const isGlowing = glowField === field;
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEditing) {
      setDraft(value);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [isEditing, value]);

  const commit = () => {
    const cleaned = field === 'studentId' ? sanitizeStudentId(draft) : draft.trim();
    onCommitEdit(field, cleaned || value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancelEdit();
    }
  };

  const handleActivate = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    onStartEdit(field);
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        aria-label={`Edit ${ariaLabel}`}
        className="card-inline-input"
        style={style}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
    );
  }

  return (
    <span
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      title={interactive ? `Click to edit ${ariaLabel}` : undefined}
      aria-label={interactive ? `${ariaLabel}: ${displayValue || value || placeholder}. Click to edit.` : undefined}
      data-glow={isGlowing ? 'true' : undefined}
      data-field={field}
      className={interactive ? 'card-editable' : undefined}
      style={{
        ...style,
        borderRadius: '5px',
        padding: interactive ? '1px 3px' : '0',
        marginLeft: interactive ? '-3px' : '0',
      }}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (!interactive) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onStartEdit(field);
        }
      }}
    >
      {displayValue || value || placeholder}
    </span>
  );
}

/** Shared die-cut punch slot near the top center of the card. */
function DieCutSlot({ slotBg, slotBorder }: { slotBg: string; slotBorder: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: '11px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '48px',
        height: '11px',
        borderRadius: '999px',
        backgroundColor: slotBg,
        border: `1px solid ${slotBorder}`,
        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.65)',
        zIndex: 8,
      }}
    />
  );
}

export function StudioCard({
  data,
  side,
  tilt,
  editingField,
  glowField,
  interactive = true,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
  onToggleFlip,
}: StudioCardProps) {
  const palette = STUDIO_DESIGNS[data.design];
  const dims = getCardDimensions(data.orientation);
  const foil = computeFoilStyle(tilt.x, tilt.y);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const isLandscape = data.orientation === 'landscape';

  const nameFontSize = computeNameFontSize(data.name, data.orientation);
  const initials = getInitials(data.name);

  // Generate QR code as crisp data URL (avoids canvas CSS distortion & html2canvas issues)
  useEffect(() => {
    let active = true;
    const payload = buildStudioQrPayload(data);
    QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: {
        dark: '#0A1429',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [data.name, data.studentId, data.course, data.validTill]);

  const handleCardSurfaceClick = () => {
    if (!interactive || editingField) return;
    onToggleFlip();
  };

  const baseCardStyle: React.CSSProperties = {
    border: `1px solid ${palette.rimBorder}`,
    boxShadow: `
      0 32px 68px rgba(1, 4, 14, 0.72),
      0 8px 24px rgba(1, 4, 14, 0.48),
      0 0 0 1px rgba(255, 255, 255, 0.05),
      inset 0 1px 0 rgba(255, 255, 255, ${palette.isLight ? '0.85' : '0.24'})
    `,
    fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
    color: palette.textPrimary,
    cursor: interactive && !editingField ? 'pointer' : 'default',
  };

  const foilStyle = {
    '--foil-angle': `${foil.angle}deg`,
    '--foil-pos': foil.backgroundPosition,
    '--foil-opacity': foil.sheenOpacity,
  } as React.CSSProperties;

  const headerTextPrimary = palette.id === 'minimal-white' ? '#0D1B33' : '#FFFFFF';
  const headerTextMuted =
    palette.id === 'minimal-white' ? 'rgba(13, 27, 51, 0.72)' : 'rgba(255, 255, 255, 0.82)';

  const sheenOverlayStyle: React.CSSProperties = {
    pointerEvents: 'none',
    position: 'absolute',
    inset: 0,
    background: `radial-gradient(circle at ${50 + tilt.x * 38}% ${40 + tilt.y * 34}%, rgba(255, 255, 255, ${palette.isLight ? 0.22 : 0.14}) 0%, transparent 58%)`,
    zIndex: 7,
    transition: 'background 140ms ease-out',
  };

  const sharedInline = {
    editingField,
    glowField,
    interactive,
    onStartEdit,
    onCommitEdit,
    onCancelEdit,
  };

  return (
    <div
      className="card-flip-perspective"
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
      }}
    >
      <div
        className={`card-flip-scene ${side === 'back' ? 'is-flipped' : ''}`}
        style={{
          width: `${dims.width}px`,
          height: `${dims.height}px`,
        }}
      >
        {/* ===================== FRONT FACE ===================== */}
        <div
          className="card-face card-face--front"
          style={{
            ...baseCardStyle,
            backgroundColor: palette.isLight ? '#FFFFFF' : '#091026',
            background: palette.surfaceBg,
            display: 'flex',
            flexDirection: 'column',
          }}
          onClick={handleCardSurfaceClick}
          aria-hidden={side === 'back'}
        >
        <DieCutSlot slotBg={palette.slotBg} slotBorder={palette.slotBorder} />
        <div style={sheenOverlayStyle} />

        {/* Decorative geometric header band */}
        <div
          style={{
            position: 'relative',
            flexShrink: 0,
            background: palette.headerBg,
            padding: isLandscape ? '30px 22px 14px' : '32px 22px 16px',
            borderBottom: `1px solid ${palette.divider}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontFamily: "'Sora', ui-sans-serif, system-ui, sans-serif",
                  fontSize: isLandscape ? '13px' : '13px',
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  lineHeight: 1.25,
                  color: headerTextPrimary,
                }}
              >
                <InlineEditableText
                  field="collegeName"
                  value={data.collegeName}
                  placeholder="University Name"
                  ariaLabel="college name"
                  {...sharedInline}
                />
              </div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: headerTextMuted,
                  marginTop: '2px',
                }}
              >
                <InlineEditableText
                  field="tagline"
                  value={data.tagline}
                  placeholder="Make what matters"
                  ariaLabel="tagline"
                  {...sharedInline}
                />
              </div>
            </div>
            <div
              style={{
                flexShrink: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '6px',
                backgroundColor:
                  palette.id === 'minimal-white'
                    ? 'rgba(13, 27, 51, 0.08)'
                    : 'rgba(255, 255, 255, 0.16)',
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: headerTextPrimary,
                lineHeight: 1.1,
              }}
            >
              Student
            </div>
          </div>
        </div>

        {/* Main Front Body: adapts cleanly between Portrait and Landscape */}
        {isLandscape ? (
          <div
            style={{
              flex: '1 1 auto',
              display: 'flex',
              alignItems: 'stretch',
              gap: '18px',
              padding: '18px 22px 14px',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* Left Avatar Column */}
            <div
              style={{
                width: '116px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '110px',
                  height: '128px',
                  borderRadius: '14px',
                  backgroundColor: palette.photoBg,
                  border: `2px solid ${palette.photoRing}`,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
                }}
              >
                {data.photoUrl ? (
                  <img
                    src={data.photoUrl}
                    alt={`${data.name} portrait`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      fontFamily: "'Sora', sans-serif",
                      fontSize: '32px',
                      fontWeight: 700,
                      color: palette.accentText,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {initials}
                  </div>
                )}
              </div>

              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: palette.accentText,
                  backgroundColor: palette.accentSoft,
                  padding: '4px 10px',
                  borderRadius: '6px',
                  letterSpacing: '0.04em',
                }}
              >
                <InlineEditableText
                  field="year"
                  value={data.year}
                  placeholder="Year 1"
                  ariaLabel="academic year"
                  {...sharedInline}
                />
              </div>
            </div>

            {/* Center Info Column */}
            <div
              style={{
                flex: '1 1 auto',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'Sora', ui-sans-serif, system-ui, sans-serif",
                    fontSize: `${nameFontSize}px`,
                    fontWeight: 700,
                    lineHeight: 1.18,
                    letterSpacing: '-0.02em',
                    color: palette.textPrimary,
                  }}
                >
                  <InlineEditableText
                    field="name"
                    value={data.name}
                    placeholder="Student Name"
                    ariaLabel="student name"
                    {...sharedInline}
                  />
                </div>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: palette.textSecondary,
                    marginTop: '4px',
                    lineHeight: 1.35,
                  }}
                >
                  <InlineEditableText
                    field="course"
                    value={data.course}
                    placeholder="Degree / Course"
                    ariaLabel="course"
                    {...sharedInline}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  paddingTop: '10px',
                  borderTop: `1px solid ${palette.divider}`,
                }}
              >
                <div>
                  <div style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textMuted, fontWeight: 600 }}>
                    Student ID
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                    <InlineEditableText
                      field="studentId"
                      value={data.studentId}
                      placeholder="IDT-2026-0001"
                      ariaLabel="student ID"
                      {...sharedInline}
                    />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textMuted, fontWeight: 600 }}>
                    Valid Thru
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px' }}>
                    <InlineEditableText
                      field="validTill"
                      value={data.validTill}
                      displayValue={formatValidDate(data.validTill)}
                      placeholder="2028-06"
                      ariaLabel="valid till date"
                      {...sharedInline}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right QR Column */}
            <div
              style={{
                width: '92px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingLeft: '12px',
                borderLeft: `1px solid ${palette.divider}`,
              }}
            >
              <div
                style={{
                  width: '78px',
                  height: '78px',
                  borderRadius: '10px',
                  backgroundColor: palette.qrFrameBg,
                  padding: '5px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`Verification QR code for ${data.name}`}
                    style={{ width: '68px', height: '68px', imageRendering: 'pixelated' }}
                  />
                )}
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: palette.textMuted }}>
                  Scan ID
                </div>
                <div style={{ fontSize: '9px', color: palette.textMuted, marginTop: '2px', opacity: 0.85 }}>
                  Privacy safe
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Portrait Front Body */
          <div
            style={{
              flex: '1 1 auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '22px 22px 16px',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: '126px',
                height: '140px',
                borderRadius: '18px',
                backgroundColor: palette.photoBg,
                border: `2.5px solid ${palette.photoRing}`,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 28px rgba(0, 0, 0, 0.34)',
              }}
            >
              {data.photoUrl ? (
                <img
                  src={data.photoUrl}
                  alt={`${data.name} portrait`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      fontFamily: "'Sora', sans-serif",
                      fontSize: '38px',
                      fontWeight: 700,
                      color: palette.accentText,
                      letterSpacing: '0.04em',
                      lineHeight: 1,
                    }}
                  >
                    {initials}
                  </div>
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 500,
                      color: palette.textMuted,
                      marginTop: '6px',
                    }}
                  >
                    Add photo
                  </div>
                </div>
              )}
            </div>

            {/* Name & Course */}
            <div style={{ textAlign: 'center', width: '100%', padding: '0 4px' }}>
              <div
                style={{
                  fontFamily: "'Sora', ui-sans-serif, system-ui, sans-serif",
                  fontSize: `${nameFontSize}px`,
                  fontWeight: 700,
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                  color: palette.textPrimary,
                }}
              >
                <InlineEditableText
                  field="name"
                  value={data.name}
                  placeholder="Student Name"
                  ariaLabel="student name"
                  {...sharedInline}
                />
              </div>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: palette.textSecondary,
                  marginTop: '5px',
                  lineHeight: 1.35,
                }}
              >
                <InlineEditableText
                  field="course"
                  value={data.course}
                  placeholder="Degree / Course"
                  ariaLabel="course"
                  {...sharedInline}
                />
              </div>
              <div
                style={{
                  display: 'inline-block',
                  marginTop: '8px',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  backgroundColor: palette.accentSoft,
                  color: palette.accentText,
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <InlineEditableText
                  field="year"
                  value={data.year}
                  placeholder="Year 1"
                  ariaLabel="academic year"
                  {...sharedInline}
                />
              </div>
            </div>

            {/* Metadata Grid + Verification QR */}
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                paddingTop: '14px',
                borderTop: `1px solid ${palette.divider}`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, flex: 1 }}>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
                    Student ID
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: palette.textPrimary, marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                    <InlineEditableText
                      field="studentId"
                      value={data.studentId}
                      placeholder="IDT-2026-0001"
                      ariaLabel="student ID"
                      {...sharedInline}
                    />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
                    Valid Thru
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px' }}>
                    <InlineEditableText
                      field="validTill"
                      value={data.validTill}
                      displayValue={formatValidDate(data.validTill)}
                      placeholder="2028-06"
                      ariaLabel="valid till date"
                      {...sharedInline}
                    />
                  </div>
                </div>
              </div>

              <div
                style={{
                  width: '74px',
                  height: '74px',
                  flexShrink: 0,
                  borderRadius: '10px',
                  backgroundColor: palette.qrFrameBg,
                  padding: '5px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.24)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`Verification QR code for ${data.name}`}
                    style={{ width: '64px', height: '64px', imageRendering: 'pixelated' }}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Holographic Foil Security Strip (bottom band) */}
        <div
          style={{
            flexShrink: 0,
            padding: isLandscape ? '8px 22px 11px' : '8px 22px 14px',
            borderTop: `1px solid ${palette.divider}`,
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div className="holo-foil-strip" style={{ ...foilStyle, height: '8px', width: '100%' }} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '9px',
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: palette.textMuted,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={11} aria-hidden="true" />
              Verified Campus Pass
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <RotateCw size={10} aria-hidden="true" />
              Tap to flip
            </span>
          </div>
        </div>
      </div>

      {/* ===================== BACK FACE ===================== */}
      <div
        className="card-face card-face--back"
        style={{
          ...baseCardStyle,
          backgroundColor: palette.isLight ? '#F5F7FA' : '#080E22',
          background: palette.surfaceBackBg,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isLandscape ? '30px 24px 16px' : '34px 22px 18px',
        }}
        onClick={handleCardSurfaceClick}
        aria-hidden={side === 'front'}
      >
        <DieCutSlot slotBg={palette.slotBg} slotBorder={palette.slotBorder} />
        <div style={sheenOverlayStyle} />

        {/* Magnetic-style holo stripe on back */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            borderBottom: `1px solid ${palette.divider}`,
            paddingBottom: isLandscape ? '10px' : '14px',
          }}
        >
          <div className="holo-foil-strip" style={{ ...foilStyle, height: isLandscape ? '22px' : '30px', width: '100%', borderRadius: '6px' }} />
          <div
            style={{
              marginTop: '10px',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: palette.accentText,
            }}
          >
            Emergency & Contact Info
          </div>
        </div>

        {/* Contact details grid */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: isLandscape ? '1.3fr 1fr 0.7fr' : '1fr',
            gap: isLandscape ? '14px' : '13px',
            margin: isLandscape ? '6px 0' : '10px 0',
          }}
        >
          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Campus Email
            </div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textPrimary, marginTop: '3px', wordBreak: 'break-word' }}>
              <InlineEditableText
                field="email"
                value={data.email}
                placeholder="student@campus.edu"
                ariaLabel="email address"
                {...sharedInline}
              />
            </div>
          </div>

          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Phone
            </div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textPrimary, marginTop: '3px' }}>
              <InlineEditableText
                field="phone"
                value={data.phone}
                placeholder="+1 (555) 000-0000"
                ariaLabel="phone number"
                {...sharedInline}
              />
            </div>
          </div>

          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Blood Group
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: palette.accentText, marginTop: '3px' }}>
              <InlineEditableText
                field="bloodGroup"
                value={data.bloodGroup}
                placeholder="O+"
                ariaLabel="blood group"
                {...sharedInline}
              />
            </div>
          </div>
        </div>

        {/* Return notice & signature block */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            borderTop: `1px solid ${palette.divider}`,
            paddingTop: isLandscape ? '10px' : '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: isLandscape ? '10px' : '16px',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '11px',
              lineHeight: 1.5,
              color: palette.textMuted,
            }}
          >
            If found, please return this card to the Student Affairs Office at{' '}
            <strong style={{ color: palette.textSecondary, fontWeight: 600 }}>{data.collegeName}</strong>.
            The front QR code shares only name, ID, course, and validity.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ borderBottom: `1px dashed ${palette.textMuted}`, height: '18px' }} />
              <div style={{ fontSize: '9px', color: palette.textMuted, marginTop: '4px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Cardholder
              </div>
            </div>
            <div>
              <div style={{ borderBottom: `1px dashed ${palette.textMuted}`, height: '18px' }} />
              <div style={{ fontSize: '9px', color: palette.textMuted, marginTop: '4px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Registrar
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '9px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: palette.textMuted,
            }}
          >
            <span>ID {data.studentId}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <RotateCw size={10} aria-hidden="true" />
              Tap to flip front
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

/**
 * FlatCardFace.tsx
 * Flat, non-3D, explicit-hex card renderer used exclusively for:
 *  - crisp off-screen PNG export (html2canvas never sees tilt/perspective/blur)
 *  - physical two-sided printing at 54×86mm (or 86×54mm landscape)
 */

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck } from 'lucide-react';
import {
  STUDIO_DESIGNS,
  buildStudioQrPayload,
  computeNameFontSize,
  formatValidDate,
  getCardDimensions,
  getInitials,
  type CardSide,
  type StudioCardData,
} from '../utils/studioLogic.ts';

interface FlatCardFaceProps {
  data: StudioCardData;
  side: CardSide;
  id?: string;
  /** Optional pre-generated QR data URL for instant synchronous batch ZIP export. */
  qrOverride?: string;
}

export function FlatCardFace({ data, side, id, qrOverride }: FlatCardFaceProps) {
  const palette = STUDIO_DESIGNS[data.design];
  const dims = getCardDimensions(data.orientation);
  const isLandscape = data.orientation === 'landscape';
  const [qrUrl, setQrUrl] = useState<string>(qrOverride ?? '');

  useEffect(() => {
    if (qrOverride !== undefined) {
      setQrUrl(qrOverride);
      return;
    }
    let active = true;
    QRCode.toDataURL(buildStudioQrPayload(data), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: { dark: '#0A1429', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [data.name, data.studentId, data.course, data.validTill, qrOverride]);

  const headerTextPrimary = palette.id === 'minimal-white' ? '#0D1B33' : '#FFFFFF';
  const headerTextMuted =
    palette.id === 'minimal-white' ? 'rgba(13, 27, 51, 0.72)' : 'rgba(255, 255, 255, 0.84)';
  const nameFontSize = computeNameFontSize(data.name, data.orientation);
  const initials = getInitials(data.name);

  if (side === 'back') {
    return (
      <div
        id={id}
        style={{
          width: `${dims.width}px`,
          height: `${dims.height}px`,
          borderRadius: '18px',
          backgroundColor: palette.isLight ? '#F5F7FA' : '#080E22',
          background: palette.surfaceBackBg,
          border: `1px solid ${palette.rimBorder}`,
          padding: isLandscape ? '24px 24px 16px' : '28px 22px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: palette.textPrimary,
          fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div style={{ borderBottom: `1px solid ${palette.divider}`, paddingBottom: isLandscape ? '10px' : '14px' }}>
          <div
            style={{
              height: isLandscape ? '22px' : '28px',
              width: '100%',
              borderRadius: '6px',
              background: 'linear-gradient(115deg, #5CE1C6 0%, #6298FF 38%, #FF9AD4 70%, #FFDD80 100%)',
            }}
          />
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
            Emergency &amp; Contact Info
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isLandscape ? '1.3fr 1fr 0.7fr' : '1fr',
            gap: isLandscape ? '14px' : '13px',
          }}
        >
          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Campus Email
            </div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textPrimary, marginTop: '3px', lineHeight: 1.4, wordBreak: 'break-word' }}>
              {data.email || 'Not provided'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Phone
            </div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textPrimary, marginTop: '3px', lineHeight: 1.4 }}>
              {data.phone || 'Not provided'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
              Blood Group
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: palette.accentText, marginTop: '3px', lineHeight: 1.4 }}>
              {data.bloodGroup || '—'}
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: `1px solid ${palette.divider}`,
            paddingTop: isLandscape ? '10px' : '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: isLandscape ? '10px' : '16px',
          }}
        >
          <p style={{ margin: 0, fontSize: '11px', lineHeight: 1.5, color: palette.textMuted }}>
            If found, please return this card to the Student Affairs Office at{' '}
            <strong style={{ color: palette.textSecondary, fontWeight: 600 }}>{data.collegeName}</strong>.
            The front QR code shares only name, ID, course, and validity.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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

          <div style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textMuted }}>
            ID {data.studentId}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        borderRadius: '18px',
        backgroundColor: palette.isLight ? '#FFFFFF' : '#091026',
        background: palette.surfaceBg,
        border: `1px solid ${palette.rimBorder}`,
        display: 'flex',
        flexDirection: 'column',
        color: palette.textPrimary,
        fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* Header band */}
      <div
        style={{
          flexShrink: 0,
          background: palette.headerBg,
          padding: isLandscape ? '18px 22px 14px' : '22px 22px 16px',
          borderBottom: `1px solid ${palette.divider}`,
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
              fontSize: '13px',
              fontWeight: 700,
              lineHeight: 1.3,
              color: headerTextPrimary,
            }}
          >
            {data.collegeName || 'University Name'}
          </div>
          <div style={{ fontSize: '11px', fontWeight: 500, color: headerTextMuted, marginTop: '2px', lineHeight: 1.3 }}>
            {data.tagline || 'Make what matters'}
          </div>
        </div>
        <div
          style={{
            flexShrink: 0,
            padding: '5px 9px',
            borderRadius: '6px',
            backgroundColor: palette.id === 'minimal-white' ? 'rgba(13, 27, 51, 0.08)' : 'rgba(255, 255, 255, 0.16)',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: headerTextPrimary,
            lineHeight: 1.2,
          }}
        >
          Student
        </div>
      </div>

      {/* Body */}
      {isLandscape ? (
        <div style={{ flex: '1 1 auto', display: 'flex', alignItems: 'stretch', gap: '18px', padding: '20px 22px 16px' }}>
          <div style={{ width: '116px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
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
              }}
            >
              {data.photoUrl ? (
                <img src={data.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontFamily: "'Sora', sans-serif", fontSize: '32px', fontWeight: 700, color: palette.accentText }}>
                  {initials}
                </span>
              )}
            </div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: palette.accentText, backgroundColor: palette.accentSoft, padding: '4px 10px', borderRadius: '6px' }}>
              {data.year || 'Year 1'}
            </div>
          </div>

          <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: `${nameFontSize}px`, fontWeight: 700, lineHeight: 1.25, color: palette.textPrimary, paddingBottom: '2px' }}>
                {data.name || 'Student Name'}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textSecondary, marginTop: '4px', lineHeight: 1.35 }}>
                {data.course || 'Degree / Course'}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '10px', borderTop: `1px solid ${palette.divider}` }}>
              <div>
                <div style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textMuted, fontWeight: 600 }}>Student ID</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px' }}>{data.studentId || 'IDT-0000'}</div>
              </div>
              <div>
                <div style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.textMuted, fontWeight: 600 }}>Valid Thru</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px' }}>{formatValidDate(data.validTill)}</div>
              </div>
            </div>
          </div>

          <div style={{ width: '92px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', paddingLeft: '12px', borderLeft: `1px solid ${palette.divider}` }}>
            <div style={{ width: '78px', height: '78px', borderRadius: '10px', backgroundColor: '#FFFFFF', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {qrUrl && <img src={qrUrl} alt="" style={{ width: '68px', height: '68px', imageRendering: 'pixelated' }} />}
            </div>
            <div style={{ textAlign: 'center', fontSize: '9px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: palette.textMuted }}>
              Scan ID
            </div>
          </div>
        </div>
      ) : (
        <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 22px 18px' }}>
          <div
            style={{
              width: '128px',
              height: '142px',
              borderRadius: '18px',
              backgroundColor: palette.photoBg,
              border: `2.5px solid ${palette.photoRing}`,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontFamily: "'Sora', sans-serif", fontSize: '38px', fontWeight: 700, color: palette.accentText }}>
                {initials}
              </span>
            )}
          </div>

          <div style={{ textAlign: 'center', width: '100%' }}>
            <div style={{ fontFamily: "'Sora', sans-serif", fontSize: `${nameFontSize}px`, fontWeight: 700, lineHeight: 1.25, color: palette.textPrimary, paddingBottom: '2px' }}>
              {data.name || 'Student Name'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: palette.textSecondary, marginTop: '5px', lineHeight: 1.35 }}>
              {data.course || 'Degree / Course'}
            </div>
            <div style={{ display: 'inline-block', marginTop: '8px', padding: '4px 10px', borderRadius: '6px', backgroundColor: palette.accentSoft, color: palette.accentText, fontSize: '11px', fontWeight: 600, lineHeight: 1.2 }}>
              {data.year || 'Year 1'}
            </div>
          </div>

          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', paddingTop: '14px', borderTop: `1px solid ${palette.divider}` }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, flex: 1 }}>
              <div>
                <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>Student ID</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: palette.textPrimary, marginTop: '2px' }}>{data.studentId || 'IDT-0000'}</div>
              </div>
              <div>
                <div style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>Valid Thru</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: palette.textPrimary, marginTop: '2px' }}>{formatValidDate(data.validTill)}</div>
              </div>
            </div>
            <div style={{ width: '74px', height: '74px', flexShrink: 0, borderRadius: '10px', backgroundColor: '#FFFFFF', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {qrUrl && <img src={qrUrl} alt="" style={{ width: '64px', height: '64px', imageRendering: 'pixelated' }} />}
            </div>
          </div>
        </div>
      )}

      {/* Footer foil strip */}
      <div style={{ flexShrink: 0, padding: '8px 22px 13px', borderTop: `1px solid ${palette.divider}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          style={{
            height: '8px',
            width: '100%',
            borderRadius: '4px',
            background: 'linear-gradient(115deg, #5CE1C6 0%, #6298FF 38%, #FF9AD4 70%, #FFDD80 100%)',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9px', fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: palette.textMuted }}>
          <ShieldCheck size={11} aria-hidden="true" />
          Verified Campus Pass
        </div>
      </div>
    </div>
  );
}

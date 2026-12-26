/**
 * script.js — IDentia Identity Studio
 * Clean, beginner-friendly vanilla JavaScript (no frameworks, no backend).
 * Uses two CDN libraries loaded in index.html strictly for QR & PNG export:
 *   - qrcodejs 1.0.0 (window.QRCode)
 *   - html2canvas 1.4.1 (window.html2canvas)
 */

(function () {
  'use strict';

  // ===================== CONSTANTS & COLOUR THEMES =====================
  const STORAGE_SAVED_KEY = 'identia_my_cards_v2';
  const STORAGE_DRAFT_KEY = 'identia_draft_card_v2';
  const CARD_W = 324;          // 54 mm at 6 px/mm
  const CARD_H = 514;          // 85.6 mm at 6 px/mm (CR80 vertical ID card)
  const CR80_W_MM = 54;
  const CR80_H_MM = 85.6;
  const CROP_W = 240;
  const CROP_H = 266;
  const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

  const THEMES = {
    midnight: {
      id: 'midnight',
      name: 'Midnight',
      swatch: 'linear-gradient(135deg, #0C1736 0%, #24479C 55%, #4C7DF5 100%)',
      surfaceFront: 'linear-gradient(165deg, #0E1938 0%, #091026 65%, #070C1D 100%)',
      surfaceBack: 'linear-gradient(165deg, #0C1633 0%, #080E22 100%)',
      baseFront: '#091026',
      baseBack: '#080E22',
      headerBg: 'linear-gradient(125deg, #163072 0%, #2D55B8 58%, #4C7DF5 100%)',
      textPrimary: '#FFFFFF',
      textSecondary: '#C8D7F8',
      textMuted: '#8FA4D1',
      pillBg: 'rgba(76, 125, 245, 0.2)',
      pillText: '#C9DCFF',
      divider: 'rgba(180, 204, 255, 0.16)',
      photoBg: '#13214A',
      photoRing: 'rgba(126, 224, 192, 0.6)',
      rim: 'rgba(155, 192, 255, 0.3)',
      glow: 'rgba(76, 125, 245, 0.36)',
      lanyard: '#10204A',
      lanyardEdge: '#4C7DF5',
      strip: 'linear-gradient(90deg, #4C7DF5 0%, #7EE0C0 40%, #FF9AD4 74%, #FFD778 100%)',
      isLight: false,
    },
    aurora: {
      id: 'aurora',
      name: 'Aurora',
      swatch: 'linear-gradient(135deg, #092538 0%, #146D80 55%, #7EE0C0 100%)',
      surfaceFront: 'linear-gradient(165deg, #082032 0%, #0A2738 65%, #071926 100%)',
      surfaceBack: 'linear-gradient(165deg, #082030 0%, #061724 100%)',
      baseFront: '#082032',
      baseBack: '#061724',
      headerBg: 'linear-gradient(125deg, #0E4D64 0%, #158391 58%, #52C9AD 100%)',
      textPrimary: '#F4FFFC',
      textSecondary: '#C0ECE4',
      textMuted: '#80B8AE',
      pillBg: 'rgba(126, 224, 192, 0.18)',
      pillText: '#B7F6E3',
      divider: 'rgba(158, 247, 226, 0.16)',
      photoBg: '#0E374C',
      photoRing: 'rgba(126, 224, 192, 0.72)',
      rim: 'rgba(126, 224, 192, 0.32)',
      glow: 'rgba(126, 224, 192, 0.3)',
      lanyard: '#0D3342',
      lanyardEdge: '#7EE0C0',
      strip: 'linear-gradient(90deg, #7EE0C0 0%, #39A9E8 52%, #7C83FF 100%)',
      isLight: false,
    },
    campus: {
      id: 'campus',
      name: 'Campus',
      swatch: 'linear-gradient(135deg, #0F4C9C 0%, #4C7DF5 65%, #FFFFFF 100%)',
      surfaceFront: 'linear-gradient(170deg, #FFFFFF 0%, #F2F6FC 100%)',
      surfaceBack: 'linear-gradient(170deg, #F8FAFE 0%, #ECF2FA 100%)',
      baseFront: '#FFFFFF',
      baseBack: '#F4F8FD',
      headerBg: 'linear-gradient(125deg, #0E3B7D 0%, #1D5EC2 58%, #4C7DF5 100%)',
      textPrimary: '#0D1B33',
      textSecondary: '#2C4268',
      textMuted: '#5B6F91',
      pillBg: 'rgba(15, 76, 156, 0.1)',
      pillText: '#0F4C9C',
      divider: 'rgba(15, 76, 156, 0.14)',
      photoBg: '#E4EDF9',
      photoRing: '#1D5EC2',
      rim: 'rgba(255, 255, 255, 0.56)',
      glow: 'rgba(76, 125, 245, 0.3)',
      lanyard: '#103D82',
      lanyardEdge: '#9EC2FF',
      strip: 'linear-gradient(90deg, #0F4C9C 0%, #4C7DF5 50%, #7EE0C0 100%)',
      isLight: true,
    },
    sunset: {
      id: 'sunset',
      name: 'Sunset',
      swatch: 'linear-gradient(135deg, #2D123A 0%, #C6415E 55%, #FF9457 100%)',
      surfaceFront: 'linear-gradient(165deg, #220F2E 0%, #2B1330 62%, #190A20 100%)',
      surfaceBack: 'linear-gradient(165deg, #1E0D28 0%, #14081B 100%)',
      baseFront: '#220F2E',
      baseBack: '#14081B',
      headerBg: 'linear-gradient(125deg, #6B214C 0%, #C6415E 54%, #FF9457 100%)',
      textPrimary: '#FFF8F4',
      textSecondary: '#F2CFE0',
      textMuted: '#C59BB5',
      pillBg: 'rgba(255, 148, 87, 0.2)',
      pillText: '#FFD7BE',
      divider: 'rgba(255, 212, 178, 0.18)',
      photoBg: '#3A1940',
      photoRing: 'rgba(255, 148, 87, 0.72)',
      rim: 'rgba(255, 178, 138, 0.3)',
      glow: 'rgba(255, 122, 92, 0.32)',
      lanyard: '#3B1633',
      lanyardEdge: '#FF9457',
      strip: 'linear-gradient(90deg, #FF9457 0%, #E0528A 52%, #7C83FF 100%)',
      isLight: false,
    },
    mono: {
      id: 'mono',
      name: 'Mono',
      swatch: 'linear-gradient(135deg, #0D1017 0%, #272E3B 58%, #A8B1BF 100%)',
      surfaceFront: 'linear-gradient(165deg, #141922 0%, #0D1017 100%)',
      surfaceBack: 'linear-gradient(165deg, #12161F 0%, #0B0E14 100%)',
      baseFront: '#141922',
      baseBack: '#0B0E14',
      headerBg: 'linear-gradient(125deg, #1E2430 0%, #303849 62%, #434E63 100%)',
      textPrimary: '#F7F9FC',
      textSecondary: '#CFD6E2',
      textMuted: '#929CAE',
      pillBg: 'rgba(229, 233, 240, 0.14)',
      pillText: '#F0F4F8',
      divider: 'rgba(229, 233, 240, 0.16)',
      photoBg: '#222836',
      photoRing: 'rgba(229, 233, 240, 0.5)',
      rim: 'rgba(229, 233, 240, 0.28)',
      glow: 'rgba(180, 194, 218, 0.24)',
      lanyard: '#1B202C',
      lanyardEdge: '#A3ADBE',
      strip: 'linear-gradient(90deg, #64748B 0%, #E2E8F0 52%, #94A3B8 100%)',
      isLight: false,
    },
  };

  const THEME_ORDER = ['midnight', 'aurora', 'campus', 'sunset', 'mono'];

  const STEPS = [
    { id: 'you', label: 'You', title: 'Who is this card for?', subtitle: 'Details update the card as you type.' },
    { id: 'course', label: 'Your course', title: 'Campus & program', subtitle: 'Fill in your college, course, year, ID, and valid-thru date.' },
    { id: 'photo', label: 'Your photo', title: 'Add your portrait', subtitle: 'Upload a photo, drag to position, zoom, and crop it.' },
    { id: 'style', label: 'Your style', title: 'Choose theme & export', subtitle: 'Pick a colour theme, then save high-res PNG or print CR80 size.' },
  ];

  const SAMPLE_CARD = {
    name: 'Maya Lin',
    studentId: 'IDT-2026-0418',
    course: 'B.Des Interaction Design',
    year: 'Year 3',
    collegeName: 'Northstar Institute of Technology',
    tagline: 'Learn today. Build tomorrow.',
    validTill: '2028-06',
    email: 'maya.lin@northstar.edu',
    phone: '+1 (415) 555-0194',
    bloodGroup: 'O+',
    photoUrl: null,
    theme: 'midnight',
  };

  // ===================== STATE =====================
  const state = {
    screen: new URLSearchParams(window.location.search).get('autostart') === '1' ? 'builder' : 'landing',
    step: 'you',
    side: 'front',
    card: loadDraft(),
    savedCards: loadSavedCards(),
    editingField: null,
    qrKey: '',
    qrUrl: '',
    crop: {
      img: null,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    },
  };

  let toastTimer = null;
  let dragOrigin = null;
  let cropDrag = null;

  // ===================== HELPERS =====================
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeId(raw) {
    return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
  }

  function formatValidDate(raw) {
    const t = String(raw || '').trim();
    if (!t) return 'TBD';
    const match = t.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
    if (!match) return t;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const idx = Number(match[2]) - 1;
    return idx >= 0 && idx <= 11 ? months[idx] + ' ' + match[1] : t;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'ID';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function nameFontSize(name) {
    const len = String(name || '').trim().length;
    if (len > 28) return 16;
    if (len > 22) return 19;
    if (len > 16) return 22;
    return 25;
  }

  /**
   * Privacy guarantee: QR code is generated STRICTLY from name and student ID only.
   * Email, phone, blood group, course, and date are NEVER encoded.
   */
  function buildQrPayload(card) {
    return JSON.stringify({
      name: (card.name || '').trim() || 'Student Name',
      id: sanitizeId(card.studentId) || 'IDT-0000',
    });
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (!raw) return Object.assign({}, SAMPLE_CARD);
      const parsed = JSON.parse(raw);
      return Object.assign({}, SAMPLE_CARD, parsed, {
        theme: parsed.theme && THEMES[parsed.theme] ? parsed.theme : 'midnight',
      });
    } catch (_) {
      return Object.assign({}, SAMPLE_CARD);
    }
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(state.card));
    } catch (_) {
      /* ignore storage quota errors */
    }
  }

  function loadSavedCards() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function persistSavedCards() {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(state.savedCards));
      return true;
    } catch (_) {
      return false;
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  // ===================== QR CODE (qrcodejs 1.0.0 CDN) =====================
  function ensureQrCode() {
    const payload = buildQrPayload(state.card);
    if (payload === state.qrKey && state.qrUrl) return;
    state.qrKey = payload;

    if (typeof window.QRCode !== 'function') return;

    try {
      const temp = document.createElement('div');
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      new window.QRCode(temp, {
        text: payload,
        width: 240,
        height: 240,
        colorDark: '#0A1429',
        colorLight: '#FFFFFF',
        correctLevel: window.QRCode.CorrectLevel.M,
      });
      const canvas = temp.querySelector('canvas');
      const img = temp.querySelector('img');
      state.qrUrl = canvas ? canvas.toDataURL('image/png') : (img && img.src ? img.src : '');
      document.body.removeChild(temp);

      document.querySelectorAll('.js-qr-img').forEach((el) => {
        el.src = state.qrUrl;
        el.alt = 'QR code for ' + (state.card.name || 'student');
      });
    } catch (_) {
      /* ignore QR error */
    }
  }

  // ===================== LANYARD & VERTICAL CARD MARKUP =====================
  function lanyardHtml(t, strapH, fadeTop) {
    const maskStyle = fadeTop
      ? '-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 45%,#000 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 45%,#000 100%);'
      : '';
    return (
      '<div style="position:relative;display:flex;flex-direction:column;align-items:center;margin-bottom:-18px;z-index:12;user-select:none;pointer-events:none" aria-hidden="true">' +
        '<div style="width:26px;height:' + strapH + 'px;background:' + t.lanyard + ';' +
        'background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.06) 0px,rgba(255,255,255,0.06) 2px,transparent 2px,transparent 6px);' +
        'border-left:1.5px solid ' + t.lanyardEdge + '66;border-right:1.5px solid ' + t.lanyardEdge + '66;' +
        maskStyle +
        'box-shadow:0 10px 24px rgba(2,6,18,0.55)"></div>' +
        '<svg width="44" height="48" viewBox="0 0 44 48" fill="none" style="margin-top:-2px;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.55))">' +
          '<defs><linearGradient id="clip-metal" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#E6ECF5"/><stop offset="40%" stop-color="#8B99B0"/><stop offset="70%" stop-color="#F2F6FC"/><stop offset="100%" stop-color="#586478"/>' +
          '</linearGradient></defs>' +
          '<rect x="8" y="0" width="28" height="13" rx="3" fill="url(#clip-metal)" stroke="rgba(255,255,255,0.4)" stroke-width="0.8"/>' +
          '<rect x="17" y="12.5" width="10" height="8" rx="3" fill="#6F7D94"/>' +
          '<circle cx="22" cy="24.5" r="5" stroke="url(#clip-metal)" stroke-width="2.8" fill="none"/>' +
          '<path d="M22 29.5 V39 C22 42.5 18.8 44 17.5 41.5 C16.5 39.5 17.8 37.2 20 37.2" stroke="url(#clip-metal)" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
        '</svg>' +
      '</div>'
    );
  }

  function editableText(field, text, placeholder, ariaLabel, interactive) {
    const display = esc(text || placeholder);
    if (!interactive) return '<span>' + display + '</span>';
    return (
      '<span role="button" tabindex="0" class="card-editable" data-field="' + field + '"' +
      ' title="Click to edit ' + esc(ariaLabel) + '"' +
      ' aria-label="' + esc(ariaLabel) + ': ' + display + '. Click to edit.">' + display + '</span>'
    );
  }

  function buildCardFace(card, side, opts) {
    const options = opts || {};
    const interactive = Boolean(options.interactive);
    const flat = Boolean(options.flat);
    const t = THEMES[card.theme] || THEMES.midnight;
    const slot = flat
      ? ''
      : '<div aria-hidden="true" style="position:absolute;top:11px;left:50%;transform:translateX(-50%);width:48px;height:11px;border-radius:999px;background:#060a18;border:1px solid rgba(255,255,255,0.34);box-shadow:inset 0 2px 4px rgba(0,0,0,0.65);z-index:8"></div>';
    const shadow = flat
      ? 'none'
      : '0 30px 66px rgba(1,4,14,0.72),0 8px 24px rgba(1,4,14,0.48),inset 0 1px 0 rgba(255,255,255,' + (t.isLight ? '0.85' : '0.24') + ')';

    // Back face
    if (side === 'back') {
      return (
        '<div class="' + (flat ? '' : 'card-face card-face--back') + '"' +
        ' style="width:' + CARD_W + 'px;height:' + CARD_H + 'px;border-radius:' + (flat ? '16px' : '20px') + ';' +
        'background-color:' + t.baseBack + ';background:' + t.surfaceBack + ';border:1px solid ' + t.rim + ';box-shadow:' + shadow + ';' +
        'display:flex;flex-direction:column;justify-content:space-between;padding:' + (flat ? '28px 22px 18px' : '34px 22px 18px') + ';' +
        'color:' + t.textPrimary + ';font-family:\'Inter\',sans-serif;overflow:hidden;cursor:' + (interactive ? 'pointer' : 'default') + '">' +
          slot +
          '<div style="border-bottom:1px solid ' + t.divider + ';padding-bottom:14px">' +
            '<div style="height:26px;width:100%;border-radius:6px;background:' + t.strip + '"></div>' +
            '<div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">' +
              '<span style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:' + t.pillText + '">Emergency &amp; Contact</span>' +
              '<span style="font-size:8.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:' + t.textMuted + ';border:1px solid ' + t.divider + ';padding:2px 6px;border-radius:4px">Demo / Project ID</span>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:14px">' +
            '<div><div style="font-size:9px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:' + t.textMuted + '">Campus Email</div>' +
              '<div style="font-size:13px;font-weight:500;margin-top:3px;word-break:break-word;line-height:1.4">' +
              (flat ? esc(card.email) : editableText('email', card.email, 'student@campus.edu', 'campus email', interactive)) + '</div></div>' +
            '<div><div style="font-size:9px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:' + t.textMuted + '">Phone</div>' +
              '<div style="font-size:13px;font-weight:500;margin-top:3px;line-height:1.4">' +
              (flat ? esc(card.phone) : editableText('phone', card.phone, '+1 (415) 555-0194', 'phone', interactive)) + '</div></div>' +
            '<div><div style="font-size:9px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:' + t.textMuted + '">Blood Group</div>' +
              '<div style="font-size:14px;font-weight:700;color:' + t.pillText + ';margin-top:3px">' +
              (flat ? esc(card.bloodGroup) : editableText('bloodGroup', card.bloodGroup, 'O+', 'blood group', interactive)) + '</div></div>' +
          '</div>' +
          '<div style="border-top:1px solid ' + t.divider + ';padding-top:14px;display:flex;flex-direction:column;gap:14px">' +
            '<p style="margin:0;font-size:11px;line-height:1.5;color:' + t.textMuted + '">' +
              'If found, please return this pass to Student Affairs at <strong style="color:' + t.textSecondary + '">' + esc(card.collegeName) + '</strong>. ' +
              'Phone and blood group are never stored in the front QR code.' +
            '</p>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">' +
              '<div><div style="border-bottom:1px dashed ' + t.textMuted + ';height:16px"></div><div style="font-size:9px;color:' + t.textMuted + ';margin-top:4px;letter-spacing:0.06em;text-transform:uppercase">Cardholder</div></div>' +
              '<div><div style="border-bottom:1px dashed ' + t.textMuted + ';height:16px"></div><div style="font-size:9px;color:' + t.textMuted + ';margin-top:4px;letter-spacing:0.06em;text-transform:uppercase">Authorized</div></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;font-size:9px;letter-spacing:0.08em;text-transform:uppercase;color:' + t.textMuted + '">' +
              '<span>ID ' + esc(card.studentId) + '</span>' + (flat ? '' : '<span>↻ Tap to flip front</span>') +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    // Front face
    const avatarHtml = card.photoUrl
      ? '<img src="' + esc(card.photoUrl) + '" alt="' + esc(card.name) + ' portrait" style="width:100%;height:100%;object-fit:cover;display:block"/>'
      : '<span style="font-family:\'Sora\',sans-serif;font-size:38px;font-weight:700;color:' + t.pillText + ';letter-spacing:0.03em">' + esc(getInitials(card.name)) + '</span>';

    return (
      '<div class="' + (flat ? '' : 'card-face card-face--front') + '"' +
      ' style="width:' + CARD_W + 'px;height:' + CARD_H + 'px;border-radius:' + (flat ? '16px' : '20px') + ';' +
      'background-color:' + t.baseFront + ';background:' + t.surfaceFront + ';border:1px solid ' + t.rim + ';box-shadow:' + shadow + ';' +
      'display:flex;flex-direction:column;color:' + t.textPrimary + ';font-family:\'Inter\',sans-serif;overflow:hidden;cursor:' + (interactive ? 'pointer' : 'default') + '">' +
        slot +
        // Blue gradient header band
        '<div style="flex-shrink:0;background:' + t.headerBg + ';padding:' + (flat ? '22px 22px 15px' : '32px 22px 15px') + ';border-bottom:1px solid ' + t.divider + ';display:flex;align-items:center;justify-content:space-between;gap:10px">' +
          '<div style="min-width:0;flex:1">' +
            '<div style="font-family:\'Sora\',sans-serif;font-size:13px;font-weight:700;line-height:1.25;color:#FFFFFF">' +
              (flat ? esc(card.collegeName) : editableText('collegeName', card.collegeName, 'College Name', 'college name', interactive)) +
            '</div>' +
            '<div style="font-size:10.5px;font-weight:500;color:rgba(255,255,255,0.82);margin-top:2px">' +
              (flat ? esc(card.tagline) : editableText('tagline', card.tagline, 'Learn today. Build tomorrow.', 'tagline', interactive)) +
            '</div>' +
          '</div>' +
          '<span style="flex-shrink:0;padding:4px 8px;border-radius:6px;background:rgba(255,255,255,0.18);font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#FFFFFF">STUDENT</span>' +
        '</div>' +

        // Main vertical body
        '<div style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:18px 22px 14px">' +
          '<div style="width:124px;height:136px;border-radius:18px;background:' + t.photoBg + ';border:2.5px solid ' + t.photoRing + ';overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 26px rgba(0,0,0,0.32)">' +
            avatarHtml +
          '</div>' +
          '<div style="text-align:center;width:100%">' +
            '<div style="font-family:\'Sora\',sans-serif;font-size:' + nameFontSize(card.name) + 'px;font-weight:700;line-height:1.2;color:' + t.textPrimary + '">' +
              (flat ? esc(card.name) : editableText('name', card.name, 'Student Name', 'full name', interactive)) +
            '</div>' +
            '<div style="font-size:13px;font-weight:500;color:' + t.textSecondary + ';margin-top:4px;line-height:1.3">' +
              (flat ? esc(card.course) : editableText('course', card.course, 'Course Name', 'course', interactive)) +
            '</div>' +
            '<div style="display:inline-flex;align-items:center;gap:6px;margin-top:8px">' +
              '<span style="padding:3px 10px;border-radius:6px;background:' + t.pillBg + ';color:' + t.pillText + ';font-size:11px;font-weight:600">' +
                (flat ? esc(card.year) : editableText('year', card.year, 'Year 1', 'year', interactive)) +
              '</span>' +
              '<span style="padding:3px 7px;border-radius:6px;border:1px solid ' + t.divider + ';color:' + t.textMuted + ';font-size:9px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase">Demo ID</span>' +
            '</div>' +
          '</div>' +

          '<div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:12px;border-top:1px solid ' + t.divider + '">' +
            '<div style="display:flex;flex-direction:column;gap:7px;min-width:0;flex:1">' +
              '<div><div style="font-size:9px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:' + t.textMuted + '">Student ID</div>' +
                '<div style="font-size:13px;font-weight:700;margin-top:2px">' + (flat ? esc(card.studentId) : editableText('studentId', card.studentId, 'IDT-2026-0001', 'student ID', interactive)) + '</div></div>' +
              '<div><div style="font-size:9px;font-weight:600;letter-spacing:0.09em;text-transform:uppercase;color:' + t.textMuted + '">Valid Thru</div>' +
                '<div style="font-size:13px;font-weight:600;margin-top:2px">' + (flat ? esc(formatValidDate(card.validTill)) : editableText('validTill', formatValidDate(card.validTill), 'Jun 2028', 'valid thru', interactive)) + '</div></div>' +
            '</div>' +
            '<div style="width:74px;height:74px;flex-shrink:0;border-radius:10px;background:#FFFFFF;padding:5px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.22)">' +
              '<img class="js-qr-img" src="' + esc(state.qrUrl) + '" alt="QR code for ' + esc(card.name) + '" style="width:64px;height:64px;image-rendering:pixelated;display:block"/>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // Bottom colour strip + labels
        '<div style="flex-shrink:0;padding:8px 22px 13px;border-top:1px solid ' + t.divider + ';display:flex;flex-direction:column;gap:6px">' +
          '<div style="height:8px;width:100%;border-radius:4px;background:' + t.strip + '"></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;font-size:9px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:' + t.textMuted + '">' +
            '<span>Verified Campus Pass</span>' + (flat ? '<span>Project / Demo ID</span>' : '<span>Tap to flip</span>') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCardAndPortals() {
    const t = THEMES[state.card.theme] || THEMES.midnight;
    const isBuilder = state.screen === 'builder';
    const strapH = isBuilder ? 42 : 74;
    const totalH = strapH + 30 + CARD_H + 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxScaleH = isBuilder ? Math.max(280, vh * 0.46) : Math.max(260, vh - 285);
    const scale = Math.min(1, Math.max(0.56, Math.min((vw - 40) / CARD_W, maxScaleH / totalH)));

    document.getElementById('studio-shell').style.setProperty('--card-glow', t.glow);
    const mount = document.getElementById(isBuilder ? 'builder-card-mount' : 'landing-card-mount');
    const other = document.getElementById(isBuilder ? 'landing-card-mount' : 'builder-card-mount');
    other.innerHTML = '';

    mount.innerHTML =
      '<div class="card-scale-frame" style="width:' + Math.round(CARD_W * scale) + 'px;height:' + Math.round(totalH * scale) + 'px">' +
        '<div style="transform:scale(' + scale + ');transform-origin:top center;width:' + CARD_W + 'px">' +
          '<div class="lanyard-pendulum"><div class="lanyard-sway-layer">' +
            '<div id="drag-card-host" style="display:flex;flex-direction:column;align-items:center;padding-bottom:12px;transition:transform 650ms cubic-bezier(0.22,1.35,0.36,1)">' +
              lanyardHtml(t, strapH, isBuilder) +
              '<div class="card-flip-perspective" style="width:' + CARD_W + 'px;height:' + CARD_H + 'px">' +
                '<div id="card-flip-scene" class="card-flip-scene' + (state.side === 'back' ? ' is-flipped' : '') + '" style="width:' + CARD_W + 'px;height:' + CARD_H + 'px">' +
                  buildCardFace(state.card, 'front', { interactive: true }) +
                  buildCardFace(state.card, 'back', { interactive: true }) +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div></div>' +
        '</div>' +
      '</div>';

    // Flat hidden export targets
    document.getElementById('flat-export-front').innerHTML = buildCardFace(state.card, 'front', { flat: true });
    document.getElementById('flat-export-back').innerHTML = buildCardFace(state.card, 'back', { flat: true });

    // Exact CR80 physical print sheet (54 × 85.6 mm)
    const printScale = CR80_W_MM / CARD_W;
    document.getElementById('print-sheet').innerHTML =
      '<div style="width:' + CR80_W_MM + 'mm;height:' + CR80_H_MM + 'mm;overflow:hidden">' +
        '<div style="transform:scale(' + printScale + ');transform-origin:top left;width:' + CARD_W + 'px;height:' + CARD_H + 'px">' +
          buildCardFace(state.card, 'front', { flat: true }) +
        '</div>' +
      '</div>' +
      '<div style="width:' + CR80_W_MM + 'mm;height:' + CR80_H_MM + 'mm;overflow:hidden">' +
        '<div style="transform:scale(' + printScale + ');transform-origin:top left;width:' + CARD_W + 'px;height:' + CARD_H + 'px">' +
          buildCardFace(state.card, 'back', { flat: true }) +
        '</div>' +
      '</div>';

    bindCardInteractions();
    ensureQrCode();
  }

  // ===================== DRAG TO SWING, FLIP & LIVE TEXT EDIT =====================
  function bindCardInteractions() {
    const host = document.getElementById('drag-card-host');
    if (!host) return;

    host.addEventListener('pointerdown', (e) => {
      if (state.editingField || e.target.closest('.card-editable') || e.target.closest('.card-inline-input')) return;
      dragOrigin = { x: e.clientX, y: e.clientY };
      host.style.transition = 'none';
    });

    host.addEventListener('pointermove', (e) => {
      if (!dragOrigin) return;
      const dx = Math.max(-72, Math.min(72, (e.clientX - dragOrigin.x) * 0.55));
      const dy = Math.max(-24, Math.min(44, (e.clientY - dragOrigin.y) * 0.45));
      host.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) rotate(' + (dx * -0.1) + 'deg)';
    });

    const release = () => {
      if (!dragOrigin) return;
      dragOrigin = null;
      host.style.transition = 'transform 650ms cubic-bezier(0.22,1.35,0.36,1)';
      host.style.transform = 'translate3d(0,0,0) rotate(0deg)';
    };

    host.addEventListener('pointerup', release);
    host.addEventListener('pointerleave', release);
    host.addEventListener('pointercancel', release);

    host.querySelectorAll('.card-face').forEach((face) => {
      face.addEventListener('click', (e) => {
        if (state.editingField || e.target.closest('.card-editable') || e.target.closest('.card-inline-input')) return;
        setSide(state.side === 'front' ? 'back' : 'front');
      });
    });

    host.querySelectorAll('.card-editable').forEach((el) => {
      const openEdit = (e) => {
        e.stopPropagation();
        startInlineEdit(el);
      };
      el.addEventListener('click', openEdit);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEdit(e);
        }
      });
    });
  }

  function startInlineEdit(span) {
    const field = span.getAttribute('data-field');
    if (!field || state.editingField) return;
    state.editingField = field;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'card-inline-input';
    input.value = field === 'validTill' ? state.card.validTill : (state.card[field] || '');
    input.setAttribute('aria-label', 'Edit ' + field);
    input.addEventListener('click', (e) => e.stopPropagation());

    const done = (commit) => {
      if (state.editingField !== field) return;
      state.editingField = null;
      if (commit) {
        const val = field === 'studentId' ? sanitizeId(input.value) : input.value.trim();
        if (val) {
          state.card[field] = val;
          saveDraft();
          syncInputsFromState();
        }
      }
      renderCardAndPortals();
    };

    input.addEventListener('blur', () => done(true));
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); done(true); }
      else if (e.key === 'Escape') { e.preventDefault(); done(false); }
    });

    span.replaceWith(input);
    input.focus();
    input.select();
  }

  function setSide(next) {
    state.side = next;
    const scene = document.getElementById('card-flip-scene');
    if (scene) scene.classList.toggle('is-flipped', next === 'back');
    document.getElementById('stage-flip-label').textContent = next === 'front' ? 'Flip to back' : 'Flip to front';
    document.getElementById('stage-flip-btn').setAttribute('aria-label', next === 'front' ? 'Flip card to back' : 'Flip card to front');
  }

  // ===================== SCREEN, STEP & THEME SYNC =====================
  function renderScreen() {
    const isLanding = state.screen === 'landing';
    document.getElementById('landing-view').classList.toggle('hidden', !isLanding);
    document.getElementById('builder-view').classList.toggle('hidden', isLanding);

    const badge = document.getElementById('saved-count-badge');
    badge.textContent = String(state.savedCards.length);
    badge.classList.toggle('hidden', state.savedCards.length === 0);

    const idx = STEPS.findIndex((s) => s.id === state.step);
    document.getElementById('step-title').textContent = STEPS[idx].title;
    document.getElementById('step-subtitle').textContent = STEPS[idx].subtitle;

    document.querySelectorAll('.step-tab').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
      btn.classList.toggle('is-done', i < idx);
      btn.setAttribute('aria-current', i === idx ? 'step' : 'false');
    });

    document.querySelectorAll('.step-pane').forEach((pane) => {
      pane.classList.toggle('hidden', pane.getAttribute('data-pane') !== state.step);
    });

    document.getElementById('step-back-btn').disabled = idx === 0;
    document.getElementById('step-next-label').textContent =
      idx === STEPS.length - 1 ? 'Save PNG (Front)' : 'Next: ' + STEPS[idx + 1].label + ' →';

    renderThemeGrid();
    renderCardAndPortals();
  }

  function renderThemeGrid() {
    const active = THEMES[state.card.theme] || THEMES.midnight;
    document.getElementById('style-theme-label').textContent = 'Colour theme — ' + active.name;
    const grid = document.getElementById('theme-grid');
    grid.innerHTML = THEME_ORDER.map((id) => {
      const t = THEMES[id];
      return (
        '<button type="button" class="theme-tile" data-theme="' + id + '" aria-pressed="' + (state.card.theme === id) + '">' +
          '<span class="theme-swatch" style="background:' + t.swatch + '"></span>' +
          '<span>' + t.name + '</span>' +
        '</button>'
      );
    }).join('');
    grid.querySelectorAll('.theme-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.card.theme = btn.getAttribute('data-theme');
        saveDraft();
        renderThemeGrid();
        renderCardAndPortals();
      });
    });
  }

  function syncInputsFromState() {
    document.getElementById('input-name').value = state.card.name;
    document.getElementById('input-email').value = state.card.email;
    document.getElementById('input-phone').value = state.card.phone;
    document.getElementById('input-blood').value = state.card.bloodGroup;
    document.getElementById('input-college').value = state.card.collegeName;
    document.getElementById('input-course').value = state.card.course;
    document.getElementById('input-year').value = state.card.year;
    document.getElementById('input-student-id').value = state.card.studentId;
    document.getElementById('input-valid-till').value = state.card.validTill;
    document.getElementById('input-tagline').value = state.card.tagline;
  }

  // ===================== VALIDATION (REQUIRED, EMAIL, PHONE) =====================
  function validateStep(stepId) {
    const errors = {};
    if (stepId === 'you') {
      if (!state.card.name.trim()) {
        errors.name = 'Please enter your full name.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.card.email.trim())) {
        errors.email = 'Please enter a valid campus email (e.g., name@college.edu).';
      }
      const digits = state.card.phone.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        errors.phone = 'Please enter a valid phone number (7–15 digits).';
      }
    }
    if (stepId === 'course') {
      if (!state.card.collegeName.trim()) errors.collegeName = 'Please enter your college name.';
      if (!state.card.course.trim()) errors.course = 'Please enter your course or degree.';
      if (!state.card.year.trim()) errors.year = 'Please enter your academic year (e.g., Year 3).';
      if (!sanitizeId(state.card.studentId)) errors.studentId = 'Please enter a student ID using letters or numbers.';
      if (!state.card.validTill.trim()) errors.validTill = 'Please pick a valid-thru month.';
    }

    const fieldToInput = {
      name: 'input-name',
      email: 'input-email',
      phone: 'input-phone',
      collegeName: 'input-college',
      course: 'input-course',
      year: 'input-year',
      studentId: 'input-student-id',
      validTill: 'input-valid-till',
    };

    Object.keys(fieldToInput).forEach((k) => {
      const errEl = document.getElementById('err-' + k);
      const inpEl = document.getElementById(fieldToInput[k]);
      if (errors[k]) {
        errEl.textContent = errors[k];
        errEl.classList.remove('hidden');
        inpEl.setAttribute('aria-invalid', 'true');
      } else {
        errEl.classList.add('hidden');
        inpEl.setAttribute('aria-invalid', 'false');
      }
    });

    return Object.keys(errors).length === 0;
  }

  // ===================== PHOTO UPLOAD, DRAG, ZOOM & CROP =====================
  function drawCropPreview(applyToCard) {
    const canvas = document.getElementById('photo-crop-canvas');
    const c = state.crop;
    if (!c.img || !canvas) return;
    const dpr = 2;
    canvas.width = CROP_W * dpr;
    canvas.height = CROP_H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0c1633';
    ctx.fillRect(0, 0, CROP_W, CROP_H);

    const cover = Math.max(CROP_W / c.img.naturalWidth, CROP_H / c.img.naturalHeight) * c.zoom;
    const w = c.img.naturalWidth * cover;
    const h = c.img.naturalHeight * cover;
    ctx.drawImage(c.img, (CROP_W - w) / 2 + c.offsetX, (CROP_H - h) / 2 + c.offsetY, w, h);

    if (applyToCard) {
      state.card.photoUrl = canvas.toDataURL('image/png');
      saveDraft();
      renderCardAndPortals();
      showToast('Photo cropped and applied to card.');
    }
  }

  function handlePhotoFile(file) {
    const errEl = document.getElementById('photo-error');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      errEl.textContent = 'Please select a JPG, PNG, or WebP photo.';
      errEl.classList.remove('hidden');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      errEl.textContent = 'That photo is larger than 2 MB. Try a smaller file.';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.crop = { img, zoom: 1, offsetX: 0, offsetY: 0 };
        document.getElementById('photo-zoom').value = '1';
        document.getElementById('zoom-val').textContent = '100%';
        document.getElementById('photo-dropzone').classList.add('hidden');
        document.getElementById('photo-editor-controls').classList.remove('hidden');
        setSide('front');
        drawCropPreview(true);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  // ===================== PNG EXPORT (html2canvas CDN) =====================
  async function exportPng(side) {
    const status = document.getElementById('export-status');
    if (typeof window.html2canvas !== 'function') {
      status.textContent = 'PNG library could not load. Check your internet connection.';
      status.classList.remove('hidden');
      return;
    }
    status.textContent = 'Exporting high-resolution ' + side + ' PNG…';
    status.classList.remove('hidden');
    try {
      const host = document.getElementById(side === 'front' ? 'flat-export-front' : 'flat-export-back');
      const canvas = await window.html2canvas(host.firstElementChild, {
        width: CARD_W,
        height: CARD_H,
        scale: 4,
        backgroundColor: null,
        useCORS: true,
      });
      const blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej()), 'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = (state.card.name || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = 'identia-' + slug + '-' + side + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = (side === 'front' ? 'Front' : 'Back') + ' PNG downloaded!';
      showToast((side === 'front' ? 'Front' : 'Back') + ' PNG downloaded.');
    } catch (_) {
      status.textContent = 'Could not export PNG. Please try again.';
    }
  }

  // ===================== MY CARDS (localStorage) =====================
  function saveToMyCards() {
    state.savedCards.unshift({
      id: 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      data: Object.assign({}, state.card),
    });
    const ok = persistSavedCards();
    const badge = document.getElementById('saved-count-badge');
    badge.textContent = String(state.savedCards.length);
    badge.classList.toggle('hidden', state.savedCards.length === 0);
    renderDrawer();
    showToast(ok ? 'Saved to My cards.' : 'Storage is full. Delete an older card first.');
  }

  function renderDrawer() {
    const list = document.getElementById('drawer-list');
    if (state.savedCards.length === 0) {
      list.innerHTML = '<div class="saved-empty"><strong>No saved cards yet</strong><br/><br/>Finish your ID and click &ldquo;Save to My cards&rdquo; to keep copies in this browser.</div>';
      return;
    }
    list.innerHTML = state.savedCards
      .map((entry) => {
        const t = THEMES[entry.data.theme] || THEMES.midnight;
        const avatar = entry.data.photoUrl
          ? '<img src="' + esc(entry.data.photoUrl) + '" alt=""/>'
          : esc(getInitials(entry.data.name));
        return (
          '<div class="saved-card-item">' +
            '<div class="saved-card-top">' +
              '<div class="saved-avatar" style="background:' + t.headerBg + '">' + avatar + '</div>' +
              '<div class="saved-meta">' +
                '<div class="saved-name">' + esc(entry.data.name) + '</div>' +
                '<div class="saved-sub">' + esc(entry.data.studentId) + ' · ' + esc(t.name) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="saved-actions">' +
              '<button type="button" class="mini-btn flex-1" data-act="open" data-id="' + esc(entry.id) + '">Reopen</button>' +
              '<button type="button" class="mini-btn mini-btn--danger" data-act="delete" data-id="' + esc(entry.id) + '">Delete</button>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');

    list.querySelectorAll('button[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (btn.getAttribute('data-act') === 'open') {
          const found = state.savedCards.find((c) => c.id === id);
          if (!found) return;
          state.card = Object.assign({}, found.data);
          state.screen = 'builder';
          saveDraft();
          syncInputsFromState();
          renderScreen();
          document.getElementById('cards-drawer').classList.add('hidden');
          showToast('Opened ' + found.data.name + '.');
        } else {
          state.savedCards = state.savedCards.filter((c) => c.id !== id);
          persistSavedCards();
          renderDrawer();
          renderScreen();
          showToast('Card deleted.');
        }
      });
    });
  }

  // ===================== EVENT WIRING =====================
  document.getElementById('brand-home-btn').addEventListener('click', () => {
    state.screen = 'landing';
    state.editingField = null;
    renderScreen();
  });

  document.getElementById('create-id-btn').addEventListener('click', () => {
    state.screen = 'builder';
    state.step = 'you';
    renderScreen();
  });

  document.getElementById('header-cards-btn').addEventListener('click', () => {
    renderDrawer();
    document.getElementById('cards-drawer').classList.remove('hidden');
  });

  document.getElementById('drawer-close-btn').addEventListener('click', () => {
    document.getElementById('cards-drawer').classList.add('hidden');
  });

  document.getElementById('cards-drawer').addEventListener('click', (e) => {
    if (e.target.id === 'cards-drawer') e.currentTarget.classList.add('hidden');
  });

  document.getElementById('stage-flip-btn').addEventListener('click', () => {
    setSide(state.side === 'front' ? 'back' : 'front');
  });

  document.querySelectorAll('.step-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.step = btn.getAttribute('data-step');
      renderScreen();
    });
  });

  document.getElementById('step-back-btn').addEventListener('click', () => {
    const idx = STEPS.findIndex((s) => s.id === state.step);
    if (idx > 0) {
      state.step = STEPS[idx - 1].id;
      renderScreen();
    }
  });

  document.getElementById('builder-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStep(state.step)) return;
    const idx = STEPS.findIndex((s) => s.id === state.step);
    if (idx < STEPS.length - 1) {
      state.step = STEPS[idx + 1].id;
      if (state.step === 'course' || state.step === 'photo') state.side = 'front';
      renderScreen();
    } else {
      exportPng('front');
    }
  });

  // Live form input binding
  const bindings = [
    ['input-name', 'name'],
    ['input-email', 'email'],
    ['input-phone', 'phone'],
    ['input-blood', 'bloodGroup'],
    ['input-college', 'collegeName'],
    ['input-course', 'course'],
    ['input-year', 'year'],
    ['input-student-id', 'studentId'],
    ['input-valid-till', 'validTill'],
    ['input-tagline', 'tagline'],
  ];

  bindings.forEach(([id, key]) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state.card[key] = key === 'studentId' ? sanitizeId(el.value) : el.value;
      if (key === 'studentId') el.value = state.card[key];
      saveDraft();
      renderCardAndPortals();
    });
    el.addEventListener('focus', () => {
      const side = el.getAttribute('data-focus-side');
      if (side && side !== state.side) setSide(side);
    });
  });

  // Photo editor events
  const fileInput = document.getElementById('photo-file-input');
  const dropzone = document.getElementById('photo-dropzone');
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('is-dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => { e.preventDefault(); dropzone.classList.remove('is-dragover'); handlePhotoFile(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change', (e) => { handlePhotoFile(e.target.files[0]); e.target.value = ''; });
  document.getElementById('photo-replace-btn').addEventListener('click', () => fileInput.click());
  document.getElementById('photo-crop-btn').addEventListener('click', () => drawCropPreview(true));
  document.getElementById('photo-remove-btn').addEventListener('click', () => {
    state.crop.img = null;
    state.card.photoUrl = null;
    saveDraft();
    document.getElementById('photo-editor-controls').classList.add('hidden');
    dropzone.classList.remove('hidden');
    renderCardAndPortals();
  });

  document.getElementById('photo-zoom').addEventListener('input', (e) => {
    state.crop.zoom = Number(e.target.value);
    document.getElementById('zoom-val').textContent = Math.round(state.crop.zoom * 100) + '%';
    drawCropPreview(false);
  });

  const cropCanvas = document.getElementById('photo-crop-canvas');
  cropCanvas.addEventListener('pointerdown', (e) => {
    if (!state.crop.img) return;
    cropCanvas.setPointerCapture(e.pointerId);
    cropDrag = { x: e.clientX, y: e.clientY, ox: state.crop.offsetX, oy: state.crop.offsetY };
  });
  cropCanvas.addEventListener('pointermove', (e) => {
    if (!cropDrag) return;
    state.crop.offsetX = cropDrag.ox + (e.clientX - cropDrag.x);
    state.crop.offsetY = cropDrag.oy + (e.clientY - cropDrag.y);
    drawCropPreview(false);
  });
  cropCanvas.addEventListener('pointerup', () => { cropDrag = null; });
  cropCanvas.addEventListener('pointercancel', () => { cropDrag = null; });

  // Export, print, and save buttons
  document.getElementById('save-png-front-btn').addEventListener('click', () => exportPng('front'));
  document.getElementById('save-png-back-btn').addEventListener('click', () => exportPng('back'));
  document.getElementById('print-card-btn').addEventListener('click', () => window.print());
  document.getElementById('save-local-btn').addEventListener('click', saveToMyCards);

  window.addEventListener('resize', () => {
    if (!state.editingField) renderCardAndPortals();
  });

  // Restore saved photo into cropper when reloading
  if (state.card.photoUrl) {
    const img = new Image();
    img.onload = () => {
      state.crop.img = img;
      document.getElementById('photo-dropzone').classList.add('hidden');
      document.getElementById('photo-editor-controls').classList.remove('hidden');
      drawCropPreview(false);
    };
    img.src = state.card.photoUrl;
  }

  // Boot app
  syncInputsFromState();
  renderScreen();
})();

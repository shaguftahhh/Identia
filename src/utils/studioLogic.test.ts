import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DESIGN_ORDER,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_STUDIO_DATA,
  STUDIO_DESIGNS,
  buildExportFileName,
  buildStudioQrPayload,
  computeFoilStyle,
  computeNameFontSize,
  formatValidDate,
  getCardDimensions,
  getInitials,
  parseBatchCsv,
  sanitizeStudentId,
  validatePhotoFile,
  validateStepFields,
} from './studioLogic.ts';

test('exposes all 6 requested designs with explicit color values', () => {
  assert.deepEqual(DESIGN_ORDER, [
    'midnight',
    'aurora',
    'campus-blue',
    'minimal-white',
    'sunset',
    'mono',
  ]);
  for (const id of DESIGN_ORDER) {
    const palette = STUDIO_DESIGNS[id];
    assert.ok(palette, `missing palette for ${id}`);
    assert.ok(palette.name.length > 0);
    assert.ok(!palette.surfaceBg.includes('oklch'));
    assert.ok(!palette.headerBg.includes('oklch'));
    assert.ok(!palette.textPrimary.includes('oklch'));
  }
});

test('portrait and landscape dimensions match CR80 proportions', () => {
  const p = getCardDimensions('portrait');
  const l = getCardDimensions('landscape');
  assert.equal(p.width, 324);
  assert.equal(p.height, 516);
  assert.equal(p.printWidthMm, 54);
  assert.equal(p.printHeightMm, 86);
  assert.equal(l.width, p.height);
  assert.equal(l.height, p.width);
  assert.equal(l.printWidthMm, 86);
  assert.equal(l.printHeightMm, 54);
});

test('QR payload strictly holds only name, id, course, and valid — NEVER phone or DOB', () => {
  const raw = buildStudioQrPayload(SAMPLE_STUDIO_DATA);
  const parsed = JSON.parse(raw) as Record<string, string>;

  assert.deepEqual(Object.keys(parsed).sort(), ['course', 'id', 'name', 'valid']);
  assert.equal(parsed.name, SAMPLE_STUDIO_DATA.name);
  assert.equal(parsed.id, SAMPLE_STUDIO_DATA.studentId);
  assert.equal(parsed.course, SAMPLE_STUDIO_DATA.course);
  assert.equal(parsed.valid, 'Jun 2028');

  // Strict privacy guardrails
  assert.ok(!raw.includes(SAMPLE_STUDIO_DATA.phone));
  assert.ok(!raw.includes('555-0194'));
  assert.ok(!raw.includes(SAMPLE_STUDIO_DATA.dob));
  assert.ok(!raw.includes('2004-08-19'));
  assert.ok(!raw.includes(SAMPLE_STUDIO_DATA.email));
  assert.ok(!raw.includes(SAMPLE_STUDIO_DATA.bloodGroup));
});

test('formatValidDate formats YYYY-MM and YYYY-MM-DD and gracefully preserves text', () => {
  assert.equal(formatValidDate('2028-06'), 'Jun 2028');
  assert.equal(formatValidDate('2029-12-31'), 'Dec 2029');
  assert.equal(formatValidDate(''), 'TBD');
  assert.equal(formatValidDate('Spring 2027'), 'Spring 2027');
});

test('computeNameFontSize shrinks cleanly for long names', () => {
  const shortPortrait = computeNameFontSize('Maya Lin', 'portrait');
  const longPortrait = computeNameFontSize('Alexandria Bartholomew-Montgomery', 'portrait');
  assert.ok(longPortrait < shortPortrait);

  const shortLandscape = computeNameFontSize('Maya Lin', 'landscape');
  const longLandscape = computeNameFontSize('Alexandria Bartholomew-Montgomery', 'landscape');
  assert.ok(longLandscape < shortLandscape);
});

test('sanitizeStudentId uppercases and strips unsupported characters', () => {
  assert.equal(sanitizeStudentId(' idt 2026/0418! '), 'IDT20260418');
  assert.equal(sanitizeStudentId('idt-2026-0418'), 'IDT-2026-0418');
});

test('getInitials returns up to two uppercase characters', () => {
  assert.equal(getInitials('Maya Lin'), 'ML');
  assert.equal(getInitials('Priya'), 'PR');
  assert.equal(getInitials(''), 'ID');
});

test('computeFoilStyle shifts position and opacity smoothly across tilt range', () => {
  const center = computeFoilStyle(0, 0);
  const tilted = computeFoilStyle(1, -1);
  assert.equal(center.backgroundPosition, '50% 50%');
  assert.notEqual(tilted.backgroundPosition, center.backgroundPosition);
  assert.ok(tilted.sheenOpacity > center.sheenOpacity);
});

test('validatePhotoFile rejects wrong mime types and files over 2 MB', () => {
  assert.equal(validatePhotoFile({ type: 'image/jpeg', size: 500_000 }), null);
  assert.equal(validatePhotoFile({ type: 'image/png', size: 2 * 1024 * 1024 }), null);
  assert.ok(validatePhotoFile({ type: 'application/pdf', size: 1000 }));
  assert.ok(validatePhotoFile({ type: 'image/png', size: 2 * 1024 * 1024 + 1 }));
});

test('validateStepFields reports friendly errors for required fields and invalid email', () => {
  const youErrors = validateStepFields('you', {
    ...SAMPLE_STUDIO_DATA,
    name: '  ',
    email: 'not-an-email',
  });
  assert.ok(youErrors.name);
  assert.ok(youErrors.email);

  const courseErrors = validateStepFields('course', {
    ...SAMPLE_STUDIO_DATA,
    studentId: '',
    course: '',
  });
  assert.ok(courseErrors.studentId);
  assert.ok(courseErrors.course);
});

test('parseBatchCsv parses sample rows and reports missing fields per row', () => {
  const okResult = parseBatchCsv(SAMPLE_CSV_TEMPLATE, {
    design: 'midnight',
    orientation: 'portrait',
    tagline: 'Make what matters',
  });
  assert.equal(okResult.cards.length, 3);
  assert.equal(okResult.errors.length, 0);
  assert.equal(okResult.cards[1].name, 'Arjun Patel');

  const mixed = `${SAMPLE_CSV_TEMPLATE}\n,IDT-2026-0999,,Northstar`;
  const mixedResult = parseBatchCsv(mixed, {
    design: 'aurora',
    orientation: 'landscape',
    tagline: 'Learn boldly',
  });
  assert.equal(mixedResult.cards.length, 3);
  assert.equal(mixedResult.errors.length, 1);
  assert.equal(mixedResult.errors[0].row, 5);
});

test('buildExportFileName produces clean lowercase slugs', () => {
  assert.equal(
    buildExportFileName({ name: 'Maya Lin!', studentId: 'IDT-2026-0418' }, 'front'),
    'identia-maya-lin-idt-2026-0418-front'
  );
});


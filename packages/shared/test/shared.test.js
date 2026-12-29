import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTimeline, can, canTransition, wallStepSchema, monthlyRent } from '../src/index.js';

const h = (...s) => s.map((status, i) => ({ status, at: `2026-12-${20 + i}` }));

test('status can only move along the allowed path', () => {
  assert.ok(canTransition('NEW', 'CONTACTED'));
  assert.ok(!canTransition('NEW', 'APPROVED'));
  assert.ok(!canTransition('REJECTED', 'NEW'));
  assert.ok(!canTransition('BOGUS', 'NEW'));
});

test('timeline marks done, current and upcoming', () => {
  const t = buildTimeline(h('NEW', 'CONTACTED', 'SITE_VISIT_PENDING', 'UNDER_VERIFICATION'));
  assert.deepEqual(t.map((s) => s.state), ['done', 'done', 'done', 'current', 'upcoming', 'upcoming', 'upcoming']);
  assert.equal(t[4].at, null);
});

test('timeline is complete once available or booked', () => {
  const path = ['NEW', 'CONTACTED', 'SITE_VISIT_PENDING', 'UNDER_VERIFICATION', 'APPROVED', 'AGREEMENT_PENDING', 'AVAILABLE'];
  assert.ok(buildTimeline(h(...path)).every((s) => s.state === 'done'));
  assert.ok(buildTimeline(h(...path, 'BOOKED')).every((s) => s.state === 'done'));
});

test('rejected timeline stops at the rejection', () => {
  assert.deepEqual(buildTimeline(h('NEW', 'CONTACTED', 'REJECTED')).map((s) => s.title), ['Submitted', 'Contacted', 'Rejected']);
});

test('field executive cannot approve; only super admin manages branches', () => {
  assert.ok(can('FIELD_EXECUTIVE', 'lead:verify'));
  assert.ok(!can('FIELD_EXECUTIVE', 'lead:approve'));
  assert.ok(!can('ADMIN', 'branch:manage'));
  assert.ok(can('SUPER_ADMIN', 'branch:manage'));
});

test('advertising area cannot exceed the wall', () => {
  const wall = { wallType: 'HOUSE', adMedium: 'BANNER', ownership: 'OWN', facing: 'MARKET', lengthFt: '40', heightFt: '15', rentAmount: '5000', rentPeriod: 'MONTHLY' };
  assert.ok(wallStepSchema.safeParse({ ...wall, areaSqFt: '600' }).success);
  assert.ok(!wallStepSchema.safeParse({ ...wall, areaSqFt: '601' }).success);
});

test('yearly rent converts to a monthly figure', () => {
  assert.equal(monthlyRent({ amount: 60000, period: 'YEARLY' }), 5000);
});

test('every text the screens use can be edited, and every editable text is used', async () => {
  const { DEFAULT_TEXTS, PICTURE_KEYS, contentSchema, WEBSITE_CONTENT } = await import('../src/index.js');
  const { globSync, readFileSync } = await import('node:fs');
  const root = new URL('../../../', import.meta.url);
  const files = globSync(['frontend/{public-website,owner-app,advertiser-app}/src/**/*.{js,jsx}', 'packages/client/src/**/*.{js,jsx}'], { cwd: root }).filter((f) => !f.includes('demo'));
  const code = files.map((f) => readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8')).join('\n');
  // Written in full, or as the start of a key: 'w.slide2' for w.slide2.title, `s.step${i}.text`.
  const used = [...code.matchAll(/['"`]([wosa]\.[a-zA-Z][\w.]*)/g)].map(([, key]) => key.replace(/\.$/, ''));
  const keys = Object.keys(DEFAULT_TEXTS);
  assert.deepEqual([...new Set(used)].filter((u) => !keys.some((k) => k.startsWith(u))), []);
  assert.deepEqual(keys.filter((k) => !used.some((u) => k.startsWith(u)) && !/^[oa]\.(login|signup)\./.test(k)), []);
  for (const key of PICTURE_KEYS) assert.match(code, new RegExp(`\\b${key}\\b`));
  assert.ok(contentSchema.safeParse(WEBSITE_CONTENT).success);
});

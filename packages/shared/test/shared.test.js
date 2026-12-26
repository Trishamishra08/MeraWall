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

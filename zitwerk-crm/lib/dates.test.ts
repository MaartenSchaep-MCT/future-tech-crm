import { test } from "node:test";
import assert from "node:assert/strict";
import { bucket, endOfWeek, todayBrussels } from "./dates";

const today = "2026-11-30"; // Monday

test("spec classification examples", () => {
  assert.equal(bucket("2026-06-18", today), "achterstallig");
  assert.equal(bucket("2026-11-30", today), "vandaag");
  assert.equal(bucket("2026-12-03", today), "deze_week");
  assert.equal(bucket("2026-12-06", today), "deze_week"); // Sunday boundary
  assert.equal(bucket("2026-12-08", today), null);
});

test("endOfWeek returns the Sunday of the current week", () => {
  assert.equal(endOfWeek("2026-11-30"), "2026-12-06");
  assert.equal(endOfWeek("2026-12-06"), "2026-12-06"); // Sunday itself
  assert.equal(endOfWeek("2026-12-31"), "2027-01-03");
});

test("todayBrussels uses Brussels time, not UTC", () => {
  // 23:30 UTC on 30 Nov is already 1 Dec in Brussels (UTC+1).
  assert.equal(todayBrussels(new Date("2026-11-30T23:30:00Z")), "2026-12-01");
});

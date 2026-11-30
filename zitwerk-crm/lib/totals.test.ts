import { test } from "node:test";
import assert from "node:assert/strict";
import { calcTotals, isGeldigAantal, lijnBedrag } from "./totals";

test("spec example: 12 x 589 + 2 x 980", () => {
  assert.deepEqual(
    calcTotals([
      { aantal: 12, prijs_excl_btw: 589 },
      { aantal: 2, prijs_excl_btw: 980 },
    ]),
    { subtotaal: 9028, btw: 1895.88, totaal: 10923.88 },
  );
});

test("no float drift on cents", () => {
  assert.equal(lijnBedrag({ aantal: 3, prijs_excl_btw: 0.1 }), 0.3);
  assert.deepEqual(calcTotals([{ aantal: 1, prijs_excl_btw: 0.05 }]), { subtotaal: 0.05, btw: 0.01, totaal: 0.06 });
});

test("empty quote is zero", () => {
  assert.deepEqual(calcTotals([]), { subtotaal: 0, btw: 0, totaal: 0 });
});

test("quantity validation", () => {
  assert.ok(isGeldigAantal(1));
  assert.ok(!isGeldigAantal(0));
  assert.ok(!isGeldigAantal(1.5));
  assert.ok(!isGeldigAantal(NaN));
});

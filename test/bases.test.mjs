import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const B = require("../lib.js");

test("converting from a base to all four", () => {
  const c = B.convert("1010", 2);
  assert.equal(c.ok, true);
  assert.equal(c.value, 10);
  assert.equal(c.bin, "1010");
  assert.equal(c.oct, "12");
  assert.equal(c.dec, "10");
  assert.equal(c.hex, "a");
  assert.equal(c.bits, 4);
});

test("hex and octal input", () => {
  assert.equal(B.convert("ff", 16).value, 255);
  assert.equal(B.convert("FF", 16).value, 255, "upper case is accepted");
  assert.equal(B.convert("777", 8).value, 511);
  assert.equal(B.convert("0x1f", 16).value, 31, "a typed prefix is stripped");
});

test("toBase round trips", () => {
  for (let n = 0; n <= 500; n += 7) {
    for (const base of [2, 3, 8, 10, 16]) {
      const text = B.toBase(n, base);
      assert.equal(B.parseInBase(text, base).value, n, `round trip ${n} in base ${base}`);
    }
  }
  assert.equal(B.toBase(0, 2), "0");
  assert.equal(B.toBase(255, 16), "ff");
  assert.equal(B.toBase(-1, 2), null, "negative numbers are not converted here");
});

test("bad input is refused with a reason", () => {
  assert.equal(B.convert("2", 2).ok, false, "digit 2 does not exist in base 2");
  assert.equal(B.convert("", 2).ok, false);
  assert.equal(B.convert("-10", 2).ok, false);
  assert.equal(B.convert("10", 1).ok, false);
  assert.equal(B.convert("10", 17).ok, false);
  assert.equal(B.convert("10", 2.5).ok, false);
  assert.equal(B.convert("99999999999999999999", 10).ok, false, "too big for exact arithmetic");
});

test("binary addition is column by column and agrees with the value", () => {
  const r = B.addBinary("1011", "1101");
  assert.equal(r.ok, true);
  assert.equal(r.sum, "11000");
  assert.equal(r.sumValue, 24);
  assert.equal(r.check, B.toBase(24, 2));
  assert.equal(r.carries.length, 5, "one carry marker per column, including the new leading column");
});

test("binary addition of many random pairs agrees with ordinary addition", () => {
  let seed = 13579;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 200; i += 1) {
    const a = Math.floor(rnd() * 100000);
    const b = Math.floor(rnd() * 100000);
    const r = B.addBinary(B.toBase(a, 2), B.toBase(b, 2));
    assert.equal(r.ok, true);
    assert.equal(r.sumValue, a + b);
    assert.equal(r.sum, B.toBase(a + b, 2), `${a} + ${b}`);
  }
});

test("two's complement in a fixed number of bits", () => {
  const t = B.twosComplement(5, 4);
  assert.equal(t.ok, true);
  assert.equal(t.positive, "0101");
  assert.equal(t.flipped, "1010");
  assert.equal(t.negative, "1011");
  assert.equal(t.value, -5);
  assert.equal(t.minValue, -8);
  assert.equal(t.maxValue, 7);
  assert.equal(B.twosComplement(0, 4).negative, "0000");
  assert.equal(B.twosComplement(7, 4).negative, "1001");
});

test("two's complement refuses what does not fit", () => {
  assert.equal(B.twosComplement(8, 4).ok, false, "8 does not fit in 4 signed bits");
  assert.equal(B.twosComplement(5, 1).ok, false);
  assert.equal(B.twosComplement(5, 33).ok, false);
  assert.equal(B.twosComplement(-5, 4).ok, false);
  assert.equal(B.twosComplement(5.5, 4).ok, false);
});

test("negative of a two's complement value is its two's complement again", () => {
  for (let n = 1; n <= 100; n += 1) {
    const t = B.twosComplement(n, 8);
    assert.equal(t.ok, true);
    const back = B.parseInBase(t.negative, 2).value;
    assert.equal(back, 256 - n, `flipping ${n} in 8 bits gives ${back}`);
  }
});

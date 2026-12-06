(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BaseLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var DIGITS = '0123456789abcdef';
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function intOk(n) { return fin(n) && Math.floor(n) === n; }

  function parseInBase(text, base) {
    if (!(base >= 2 && base <= 16) || !intOk(base)) return { ok: false, reason: 'The base must be a whole number from 2 to 16.' };
    var s = String(text).trim().toLowerCase().replace(/^0[bxo]/, '');
    if (s === '') return { ok: false, reason: 'Type a number first.' };
    if (s[0] === '-') return { ok: false, reason: 'Type a positive number; the tool converts magnitudes only.' };
    var v = 0, i, d;
    for (i = 0; i < s.length; i++) {
      d = DIGITS.indexOf(s[i]);
      if (d === -1 || d >= base) return { ok: false, reason: 'The digit "' + s[i] + '" does not exist in base ' + base + '.' };
      v = v * base + d;
    }
    if (v > Number.MAX_SAFE_INTEGER) return { ok: false, reason: 'That number is too big for exact arithmetic here.' };
    return { ok: true, value: v, cleaned: s };
  }

  function toBase(n, base) {
    if (!(base >= 2 && base <= 16) || !intOk(base)) return null;
    if (!intOk(n) || n < 0) return null;
    if (n === 0) return '0';
    var out = '';
    while (n > 0) { out = DIGITS[n % base] + out; n = Math.floor(n / base); }
    return out;
  }

  function convert(text, base) {
    var p = parseInBase(text, base);
    if (!p.ok) return p;
    return {
      ok: true, value: p.value,
      bin: toBase(p.value, 2), oct: toBase(p.value, 8), dec: toBase(p.value, 10), hex: toBase(p.value, 16),
      base2: toBase(p.value, 2), base8: toBase(p.value, 8), base10: toBase(p.value, 10), base16: toBase(p.value, 16),
      bits: toBase(p.value, 2).length, digitCount: p.cleaned.length
    };
  }

  // Binary addition column by column, with the carries written out.
  function addBinary(a, b) {
    var pa = parseInBase(a, 2), pb = parseInBase(b, 2);
    if (!pa.ok) return { ok: false, reason: 'First number: ' + pa.reason };
    if (!pb.ok) return { ok: false, reason: 'Second number: ' + pb.reason };
    var x = pa.cleaned, y = pb.cleaned, len = Math.max(x.length, y.length) + 1;
    while (x.length < len) x = '0' + x;
    while (y.length < len) y = '0' + y;
    var carry = 0, out = '', carries = [], i, s;
    for (i = len - 1; i >= 0; i--) {
      s = Number(x[i]) + Number(y[i]) + carry;
      out = String(s % 2) + out;
      carries.unshift(s >= 2 ? 1 : 0);
      carry = s >= 2 ? 1 : 0;
    }
    var clean = out.replace(/^0+/, '') || '0';
    return { ok: true, sum: clean, sumValue: pa.value + pb.value, check: toBase(pa.value + pb.value, 2), carries: carries.join(''), working: x + ' + ' + y + ' = ' + out };
  }

  // Two's complement of a positive number in a fixed number of bits.
  function twosComplement(n, bits) {
    if (!intOk(n) || n < 0) return { ok: false, reason: 'Type a whole number that is zero or more.' };
    if (!intOk(bits) || bits < 2 || bits > 32) return { ok: false, reason: 'Use from 2 to 32 bits.' };
    var max = Math.pow(2, bits - 1) - 1;
    if (n > max) return { ok: false, reason: 'With ' + bits + ' bits the largest positive number is ' + max + '.' };
    var bin = toBase(n, 2), i;
    while (bin.length < bits) bin = '0' + bin;
    var flipped = '', carry = 1, out = '';
    for (i = 0; i < bin.length; i++) flipped += bin[i] === '0' ? '1' : '0';
    for (i = flipped.length - 1; i >= 0; i--) {
      var s = Number(flipped[i]) + carry;
      out = String(s % 2) + out;
      carry = s >= 2 ? 1 : 0;
    }
    return { ok: true, bits: bits, positive: bin, flipped: flipped, negative: out, value: -n, minValue: -Math.pow(2, bits - 1), maxValue: max };
  }

  // Quick divisibility checks a student can do in their head.
  function divisibility(n) {
    if (!intOk(n) || n < 0) return { ok: false, reason: 'Type a whole number that is zero or more.' };
    var digitSum = String(n).split('').reduce(function (a, d) { return a + Number(d); }, 0);
    var last = n % 10, last2 = n % 100, last3 = n % 1000;
    var alt = 0, s = String(n), i;
    for (i = 0; i < s.length; i++) alt += (i % 2 === 0 ? 1 : -1) * Number(s[s.length - 1 - i]);
    return {
      ok: true, n: n, digitSum: digitSum,
      by2: last % 2 === 0,
      by3: digitSum % 3 === 0,
      by4: last2 % 4 === 0,
      by5: last === 0 || last === 5,
      by8: last3 % 8 === 0,
      by9: digitSum % 9 === 0,
      by10: last === 0,
      by11: alt % 11 === 0,
      prime: isPrime(n)
    };
  }

  function isPrime(n) {
    if (!intOk(n) || n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (var d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
    return true;
  }

  function factorise(n) {
    if (!intOk(n) || n < 2 || n > 1e12) return { ok: false, reason: 'Type a whole number from 2 up to a trillion.' };
    var out = [], m = n, d = 2;
    while (m > 1 && d * d <= m) {
      var count = 0;
      while (m % d === 0) { m /= d; count++; }
      if (count) out.push({ prime: d, power: count });
      d += (d === 2 ? 1 : 2);
    }
    if (m > 1) out.push({ prime: m, power: 1 });
    return { ok: true, factors: out, text: out.map(function (f) { return f.power > 1 ? f.prime + '^' + f.power : String(f.prime); }).join(' × ') };
  }

  return { parseInBase: parseInBase, toBase: toBase, convert: convert, addBinary: addBinary, twosComplement: twosComplement, divisibility: divisibility, factorise: factorise, isPrime: isPrime };
});

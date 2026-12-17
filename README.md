<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Number Bases

Convert between binary, octal, decimal and hexadecimal, add binary numbers column by column with the
carries shown, and see the two's complement of a number in a fixed number of bits. Every number on
the page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Number-Bases/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Number-Bases

## Worked examples the tests assert

- `1010` in base 2 is **10**: binary `1010`, octal `12`, decimal `10`, hex `a`, 4 bits.
- `ff` in base 16 is **255**; upper case is accepted and a typed `0x` prefix is stripped.
- `777` in base 8 is **511**.
- `1011 + 1101` in binary is **11000**, which is 24, and the column carries are printed with it.
- Two's complement of **5 in 4 bits** is `0101`, flipped `1010`, negative `1011`; in 4 signed bits the
  range is −8 to 7, so 8 is refused.

## What the tests also check

- Round trips: every number from 0 to 500 converts out to bases 2, 3, 8, 10 and 16 and parses back to
  itself.
- 200 random binary additions agree with ordinary integer addition and with the conversion of the sum.
- For every n from 1 to 100, flipping n in 8 bits parses as 256 − n, which is what two's complement
  means.
- Refusals with a reason: a digit that does not exist in the base (`2` in base 2), an empty input, a
  negative number, a base outside 2 to 16, a fractional base, and a number too large for exact
  arithmetic in this tool.

This repo needed no bug fix in the library: the suite passed against the shipped code.

## Tests

```bash
npm test          # node --test, 9 groups
```

## Layout

```
index.html   the page: converter, binary adder with carries, two's complement
lib.js       the library (UMD: browser global BaseLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Magnitudes only: negatives are converted through two's complement, not with a minus sign.
- Whole numbers only, and exact only up to JavaScript's safe integer range.
- Bases 2 to 16, since the digit alphabet is 0-9 plus a-f.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).

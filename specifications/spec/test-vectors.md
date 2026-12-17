---
title: "Test vectors: Identity Card Number (BI) (Angola)"
identifier: angola-bilhete-de-identidade
version: 0.1.0
status: accepted
---

# Test vectors: Identity Card Number (BI) (Angola)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `000000000LA000` | `Ok` | `000000000LA000` |
| <a id="tv-2"></a>TV-2 | `000000000LA00` | `Length` | `000000000LA00` |
| <a id="tv-3"></a>TV-3 | `00000000ALA000` | `Structure` | `00000000ALA000` |
| <a id="tv-4"></a>TV-4 | `000000000LA00A` | `Structure` | `000000000LA00A` |
| <a id="tv-5"></a>TV-5 | `12345678901000` | `Ok` | `12345678901000` |
| <a id="tv-6"></a>TV-6 | `§00000000LA000` | `Characters` | `§00000000LA000` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `000000000LA000` | `000000000LA000` |

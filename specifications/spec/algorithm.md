---
title: "Algorithm: Identity Card Number (BI) (Angola)"
identifier: angola-bilhete-de-identidade
version: 0.1.0
status: accepted
---

# Algorithm: Identity Card Number (BI) (Angola)

This document defines `validate` and `compact` exactly. It is written from the reference
implementation, the Rust crate [`angola-bilhete-de-identidade`](https://github.com/publicprojects-io/angola-bilhete-de-identidade/tree/main/implementations/rust) (validator `angola-bilhete-de-identidade`), and
its comments; an implementation that follows it gives the same result as the Rust crate for every
input ([REQ-11](requirements.md#req-11)).

## Conventions

- Strings are sequences of characters (Unicode scalar values). `len(s)` is the number of
  **bytes** of the UTF-8 encoding of `s`; once a step has established that `s` is all ASCII,
  bytes and characters coincide. Where a length is measured before the ASCII check, the steps
  say so.
- Positions are 0-based. `s[i]` is the character at position `i`; `s[a..b]` is the characters
  at positions `a` to `b - 1`; `s[a..]` runs to the end.
- `report K` stops and returns the error kind `K`; `accept` stops and returns success. `x mod n`
  is the non-negative remainder. Integer arithmetic is exact unless a step says otherwise.
- `code(c)` is the code point of a character; `utf8(s)` is the sequence of bytes of the UTF-8
  encoding of `s`. Character tests are ASCII-only: a digit is `0`-`9`,
  an upper-case letter is `A`-`Z`, and no other Unicode digit or letter qualifies.
- Helpers called by name are defined in [Helpers](#helpers) at the end.

## Overview

```text
function validate(value):
    return validate_compact(compact(value))

function is_valid(value):
    return validate(value) is success
```

Normalization: `compact(value) = strip_separators(value)`: every space, full stop `.`, hyphen-minus `-` and solidus `/` is removed; nothing else is touched. See [strip_separators](#strip_separators).

Summary of the rules: Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.

The error kinds this identifier can report, in the order its rules first reach them:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Length`: too few or too many characters once separators are removed.
3. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

The check-digit algorithm is not published, so no checksum is applied; the shape is checked.

1. **Characters.** `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case
   letters), else report `Characters`.
2. **Length.** `len(s)` must be 14, else report `Length` (`s` is ASCII after step 1).
3. **Layout.** `s[0..9]` and `s[11..14]` must be all digits (`is_digits`), else report
   `Structure`. `s[9..11]` may be any digits or upper-case letters.
4. Accept.

## Pseudocode

```text
function validate_compact(s):
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if len(s) != 14:
        report Length                                          # Length
    if not (is_digits(s[0..9]) and is_digits(s[11..])):
        report Structure                                       # Structure
    accept
```

## Notes

- Non-ASCII input and lower-case letters fail step 1, so they are always reported as
  `Characters`; so is the empty string. Length is measured after that check, when `s` is ASCII.
- Positions 9-10 are alphanumeric by law (in practice the issuing province, such as `LA` for
  Luanda), so `12345678901000` (all digits) is accepted.
- The last three digits are two version digits and a check digit; the check digit is not
  verified.

## Helpers

The shared helpers this algorithm uses, with the same names and meaning as in the reference
implementation.

### strip_separators

`strip_separators(value) -> string`

The value with every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` removed. Every
other character, including other whitespace and non-ASCII characters, is kept in order.

```text
function strip_separators(value):
    out = ""
    for each character c of value:
        if c is not one of ' ', '.', '-', '/':
            out = out + c
    return out
```

### is_digits

`is_digits(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit `0`-`9`.

```text
function is_digits(s):
    return len(s) > 0 and every character of s is in '0'..'9'
```

### is_upper_alnum

`is_upper_alnum(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit or an ASCII upper-case letter.

```text
function is_upper_alnum(s):
    return len(s) > 0 and every character of s is in '0'..'9' or 'A'..'Z'
```

## Source

The reference implementation is section `angola-bilhete-de-identidade` of `generator/defs/angola-bilhete-de-identidade/defs/rust.rs` in the Rust
generator, emitted as the crate [`angola-bilhete-de-identidade`](https://github.com/publicprojects-io/angola-bilhete-de-identidade/tree/main/implementations/rust).

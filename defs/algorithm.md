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

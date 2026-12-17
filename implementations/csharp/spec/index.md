# Spec: Identity Card Number (BI) (Angola) — C#

- **Package**: `PublicProjects.AngolaBilheteDeIdentidade`
- **Source**: [`src/PublicProjects.AngolaBilheteDeIdentidade/AngolaBilheteDeIdentidade.cs`](../src/PublicProjects.AngolaBilheteDeIdentidade/AngolaBilheteDeIdentidade.cs)
- **Status**: implemented
- **Twin**: the Rust crate `angola-bilhete-de-identidade`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `angola-bilhete-de-identidade` components and validator; [National identification number](https://en.wikipedia.org/wiki/National_identification_number)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Angola |
| ISO 3166 code | `AO` |
| Identifier | Identity Card Number (BI) |
| Native name | Número do Bilhete de Identidade (BI) |
| Check digit | none published |

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

Where a person finds it: Printed on the Angolan identity card (Bilhete de Identidade) issued by the national identification services, and used as the tax number on AGT documents.

## Format

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

## Normalization

### `AngolaBilheteDeIdentidade.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `000000000LA000` | `000000000LA000` |

## Contract

### `AngolaBilheteDeIdentidade.Validate(string value) : AngolaBilheteDeIdentidadeError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.
- The rules are tried in this order and the first broken is returned:

1. `AngolaBilheteDeIdentidadeError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `AngolaBilheteDeIdentidadeError.Length`: too few or too many characters once separators are removed.
3. `AngolaBilheteDeIdentidadeError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `AngolaBilheteDeIdentidadeError.K`).

- `AngolaBilheteDeIdentidade.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `AngolaBilheteDeIdentidade.Parse(x)` throws `AngolaBilheteDeIdentidadeException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `AngolaBilheteDeIdentidade.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `AngolaBilheteDeIdentidadeError.Characters` | `characters that cannot appear in this identifier` | yes |
| `AngolaBilheteDeIdentidadeError.Length` | `the wrong number of characters` | yes |
| `AngolaBilheteDeIdentidadeError.Checksum` | `the check digit or check letter does not match` | no |
| `AngolaBilheteDeIdentidadeError.Date` | `an embedded date that is not a real calendar date` | no |
| `AngolaBilheteDeIdentidadeError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `000000000LA000` | `null` |
| `000000000LA00` | `AngolaBilheteDeIdentidadeError.Length` |
| `00000000ALA000` | `AngolaBilheteDeIdentidadeError.Structure` |
| `000000000LA00A` | `AngolaBilheteDeIdentidadeError.Structure` |
| `12345678901000` | `null` |
| `§00000000LA000` | `AngolaBilheteDeIdentidadeError.Characters` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/PublicProjects.AngolaBilheteDeIdentidade/AngolaBilheteDeIdentidade.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)
- Lily Design System `angola-bilhete-de-identidade-input` and `angola-bilhete-de-identidade-view` component documentation.

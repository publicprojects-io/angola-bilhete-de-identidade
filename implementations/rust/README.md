# angola-bilhete-de-identidade

Validate the **Identity Card Number (BI)** of **Angola** — Número do Bilhete de Identidade (BI) (Angola) — in Rust.

- No dependencies, no `unsafe`, no panics, no allocation beyond the compact string.
- One function to check a value, one newtype to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).

## Introduction

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

**Where to find it:** Printed on the Angolan identity card (Bilhete de Identidade) issued by the national identification services, and used as the tax number on AGT documents.

| | |
|---|---|
| Country | Angola, ISO 3166 code `AO` |
| Identifier | Identity Card Number (BI) |
| Native name | Número do Bilhete de Identidade (BI) |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```toml
[dependencies]
angola-bilhete-de-identidade = "0.1.0"
```

The minimum supported Rust version is 1.100.

## Quick start

```rust
use angola_bilhete_de_identidade::{is_valid, validate, Error};

// A well-formed value passes.
assert_eq!(validate("000000000LA000"), Ok(()));
assert!(is_valid("000000000LA000"));

// A malformed value fails with the rule it broke.
assert_eq!(validate("§00000000LA000"), Err(Error::Characters));
```

## Tutorial

### 1. Validate what the user typed

`validate` accepts the value as typed and checks its `compact` form: the identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

```rust
use angola_bilhete_de_identidade::validate;

let typed = "000000000LA000";
if validate(typed).is_ok() {
    // Accept the value.
}
```

### 2. Tell the user what is wrong

Each `Error` variant names one rule, so a form can show a specific message. Match on it to
write messages in your own words and language.

```rust
use angola_bilhete_de_identidade::{validate, Error};

fn message(error: Error) -> &'static str {
    match error {
        Error::Characters => "This number contains characters that are not allowed.",
        Error::Length => "This number has the wrong number of characters.",
        Error::Checksum => "This number looks mistyped: its check digit does not match.",
        Error::Date => "The date of birth in this number is not a real date.",
        Error::Structure => "This number does not follow the issuing rules.",
    }
}

let error = validate("§00000000LA000").unwrap_err();
assert_eq!(message(error), "This number contains characters that are not allowed.");
```

`Error` also implements `Display` and `std::error::Error`, so it works with `?` and with error
reporting crates. It never contains any part of the input, so it is safe to log.

### 3. Keep the validated value

`AngolaBilheteDeIdentidade` holds a value that has passed `validate`, in compact form. Pass it around instead
of a `String`, and the type system remembers that the value was checked.

```rust
use angola_bilhete_de_identidade::AngolaBilheteDeIdentidade;

fn record(id: &AngolaBilheteDeIdentidade) -> String {
    format!("stored {} characters", id.as_str().len())
}

let id: AngolaBilheteDeIdentidade = "000000000LA000".parse().unwrap();
assert_eq!(id.as_str(), "000000000LA000");
println!("{}", record(&id));
```

`AngolaBilheteDeIdentidade` implements `FromStr`, `TryFrom<&str>`, `Display`, `AsRef<str>`, `Clone`, `Eq`,
`Ord` and `Hash`. Equality uses the compact form, so different spellings of one identifier
compare equal.

### 4. Normalize before storing

`compact` gives the form to store and compare: the identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

```rust
use angola_bilhete_de_identidade::compact;

assert_eq!(compact("000000000LA000"), "000000000LA000");
```

### 5. Check many values at once

```rust
use angola_bilhete_de_identidade::{is_valid, validate};

let inputs = ["000000000LA000", "§00000000LA000", ""];
let accepted: Vec<&str> = inputs.into_iter().filter(|value| is_valid(value)).collect();
assert_eq!(accepted, ["000000000LA000"]);

let problems: Vec<String> = inputs
    .into_iter()
    .filter_map(|value| validate(value).err())
    .map(|error| error.to_string())
    .collect();
assert_eq!(problems.len(), 2);
```

## Examples

Every row below is a test in this crate.

| Input | Result |
|---|---|
| `000000000LA000` | `Ok(())` |
| `000000000LA00` | `Err(Error::Length)` |
| `00000000ALA000` | `Err(Error::Structure)` |
| `000000000LA00A` | `Err(Error::Structure)` |
| `12345678901000` | `Ok(())` |
| `§00000000LA000` | `Err(Error::Characters)` |

```rust
use angola_bilhete_de_identidade::{validate, Error};

assert_eq!(validate("000000000LA000"), Ok(()));
assert_eq!(validate("000000000LA00"), Err(Error::Length));
assert_eq!(validate("00000000ALA000"), Err(Error::Structure));
assert_eq!(validate("000000000LA00A"), Err(Error::Structure));
assert_eq!(validate("12345678901000"), Ok(()));
assert_eq!(validate("§00000000LA000"), Err(Error::Characters));
```

## Format

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

## Validation rules

Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.

The rules run in order, and the first one broken is reported:

| Variant | Meaning for this identifier | Example input |
|---|---|---|
| `Error::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00000000LA000` |
| `Error::Length` | too few or too many characters once separators are removed | `000000000LA00` |
| `Error::Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00000000ALA000` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `validate(&str) -> Result<(), Error>` | Check a value; on failure, name the rule it broke. |
| `is_valid(&str) -> bool` | Check a value when only yes or no matters. |
| `compact(&str) -> String` | The normalized form that is validated and stored. |
| `AngolaBilheteDeIdentidade` | A validated value: `parse`, `as_str`, `into_string`, `FromStr`, `TryFrom<&str>`, `Display`, `AsRef<str>`. |
| `Error` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `Display` and `std::error::Error`. |

Full documentation is in the rustdoc: `cargo doc --open`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the rustdoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** `validate` returns for every `&str`, including empty strings and any Unicode; it
  never panics. A test feeds it multi-byte characters at every position.
- **Standalone.** The crate has no dependencies and shares no code with the other identifier
  crates in its family: it carries its own copy of every helper it uses.
- **Strict lints.** `unsafe` is forbidden; missing documentation and every Clippy pedantic lint
  are errors.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This crate never logs, stores or transmits anything, and its errors carry no part of
the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
cargo test                        # unit tests, doctests and the README examples
cargo clippy --all-targets        # pedantic lints are denied
cargo doc --no-deps --open
```

## References

- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)
- [Specification](spec/index.md)
- Lily Design System `angola-bilhete-de-identidade-input` and `angola-bilhete-de-identidade-view` components, whose documented format
  and validator this crate follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

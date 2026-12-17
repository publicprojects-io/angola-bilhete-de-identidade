# angola-bilhete-de-identidade-with-ruby

Validate the **Identity Card Number (BI)** of **Angola** — Número do Bilhete de Identidade (BI) (Angola) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`angola-bilhete-de-identidade`](https://github.com/publicprojects-io/angola-bilhete-de-identidade/tree/main/implementations/rust): same rules, same results.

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

```sh
gem install publicprojects-angola-bilhete-de-identidade
```

Or in a Gemfile:

```ruby
gem "publicprojects-angola-bilhete-de-identidade"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/angola_bilhete_de_identidade"`; everything lives in the module `PublicProjects::AngolaBilheteDeIdentidade`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/angola_bilhete_de_identidade"

# A well-formed value passes.
PublicProjects::AngolaBilheteDeIdentidade.validate("000000000LA000") # => nil
PublicProjects::AngolaBilheteDeIdentidade.valid?("000000000LA000") # => true

# A malformed value fails with the rule it broke.
PublicProjects::AngolaBilheteDeIdentidade.validate("§00000000LA000") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/angola_bilhete_de_identidade"

typed = "000000000LA000"
PublicProjects::AngolaBilheteDeIdentidade.validate(typed) # => nil
PublicProjects::AngolaBilheteDeIdentidade.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/angola_bilhete_de_identidade"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::AngolaBilheteDeIdentidade.validate("§00000000LA000")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/angola_bilhete_de_identidade"

number = PublicProjects::AngolaBilheteDeIdentidade::Identifier.parse("000000000LA000")
number.value # => "000000000LA000"
number.to_s # => "000000000LA000"
"stored #{number.value.length} characters" # => "stored 14 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/angola_bilhete_de_identidade"

PublicProjects::AngolaBilheteDeIdentidade.compact("000000000LA000") # => "000000000LA000"
```

### 5. Check many values at once

```ruby
require "publicprojects/angola_bilhete_de_identidade"

inputs = ["000000000LA000", "§00000000LA000", ""]
inputs.select { |value| PublicProjects::AngolaBilheteDeIdentidade.valid?(value) } # => ["000000000LA000"]
inputs.count { |value| PublicProjects::AngolaBilheteDeIdentidade.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/angola_bilhete_de_identidade"

error =
  begin
    PublicProjects::AngolaBilheteDeIdentidade::Identifier.parse("§00000000LA000")
  rescue PublicProjects::AngolaBilheteDeIdentidade::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::AngolaBilheteDeIdentidade.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::AngolaBilheteDeIdentidade::Identifier.try_parse("§00000000LA000") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `000000000LA000` | `nil` |
| `000000000LA00` | `:length` |
| `00000000ALA000` | `:structure` |
| `000000000LA00A` | `:structure` |
| `12345678901000` | `nil` |
| `§00000000LA000` | `:characters` |

## Format

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

## Validation rules

Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00000000LA000` |
| `:length` | too few or too many characters once separators are removed | `000000000LA00` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00000000ALA000` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::AngolaBilheteDeIdentidade.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::AngolaBilheteDeIdentidade.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::AngolaBilheteDeIdentidade.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::AngolaBilheteDeIdentidade.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::AngolaBilheteDeIdentidade::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::AngolaBilheteDeIdentidade::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::AngolaBilheteDeIdentidade::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
- **Same as Rust.** Results match the Rust crate `angola-bilhete-de-identidade` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)
- [Specification](spec/index.md)
- Lily Design System `angola-bilhete-de-identidade-input` and `angola-bilhete-de-identidade-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

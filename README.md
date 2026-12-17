# Identity Card Number (BI) (Angola)

Validate the **Identity Card Number (BI)** of **Angola** — Número do Bilhete de Identidade (BI) (Angola) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Angola, ISO 3166 code `AO` |
| Identifier | Identity Card Number (BI) |
| Native name | Número do Bilhete de Identidade (BI) |
| Example | `000000000LA000` (compact form `000000000LA000`) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Length`, `Structure` |

Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

**Where to find it:** Printed on the Angolan identity card (Bilhete de Identidade) issued by the national identification services, and used as the tax number on AGT documents.

## Format and validation rules

**Format:** Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the BI number.

**Rules:** Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric characters (in practice the letters of the issuing province, such as LA for Luanda), two version digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit algorithm is not published, so the shape is checked.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/angola-bilhete-de-identidade-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/angola-bilhete-de-identidade-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/angola-bilhete-de-identidade-with-specifications/test-vectors.json)
- [National identification number](https://en.wikipedia.org/wiki/National_identification_number)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`angola-bilhete-de-identidade-c`](angola-bilhete-de-identidade-c/) | [README](angola-bilhete-de-identidade-c/README.md) | [spec](angola-bilhete-de-identidade-c/spec/index.md) |
| C++ | [`angola-bilhete-de-identidade-cpp`](angola-bilhete-de-identidade-cpp/) | [README](angola-bilhete-de-identidade-cpp/README.md) | [spec](angola-bilhete-de-identidade-cpp/spec/index.md) |
| C# | [`angola-bilhete-de-identidade-csharp`](angola-bilhete-de-identidade-csharp/) | [README](angola-bilhete-de-identidade-csharp/README.md) | [spec](angola-bilhete-de-identidade-csharp/spec/index.md) |
| Elixir | [`angola-bilhete-de-identidade-elixir`](angola-bilhete-de-identidade-elixir/) | [README](angola-bilhete-de-identidade-elixir/README.md) | [spec](angola-bilhete-de-identidade-elixir/spec/index.md) |
| Go | [`angola-bilhete-de-identidade-go`](angola-bilhete-de-identidade-go/) | [README](angola-bilhete-de-identidade-go/README.md) | [spec](angola-bilhete-de-identidade-go/spec/index.md) |
| Java | [`angola-bilhete-de-identidade-java`](angola-bilhete-de-identidade-java/) | [README](angola-bilhete-de-identidade-java/README.md) | [spec](angola-bilhete-de-identidade-java/spec/index.md) |
| JavaScript | [`angola-bilhete-de-identidade-javascript`](angola-bilhete-de-identidade-javascript/) | [README](angola-bilhete-de-identidade-javascript/README.md) | [spec](angola-bilhete-de-identidade-javascript/spec/index.md) |
| Kotlin | [`angola-bilhete-de-identidade-kotlin`](angola-bilhete-de-identidade-kotlin/) | [README](angola-bilhete-de-identidade-kotlin/README.md) | [spec](angola-bilhete-de-identidade-kotlin/spec/index.md) |
| PHP | [`angola-bilhete-de-identidade-php`](angola-bilhete-de-identidade-php/) | [README](angola-bilhete-de-identidade-php/README.md) | [spec](angola-bilhete-de-identidade-php/spec/index.md) |
| Python | [`angola-bilhete-de-identidade-python`](angola-bilhete-de-identidade-python/) | [README](angola-bilhete-de-identidade-python/README.md) | [spec](angola-bilhete-de-identidade-python/spec/index.md) |
| Ruby | [`angola-bilhete-de-identidade-ruby`](angola-bilhete-de-identidade-ruby/) | [README](angola-bilhete-de-identidade-ruby/README.md) | [spec](angola-bilhete-de-identidade-ruby/spec/index.md) |
| Rust | [`angola-bilhete-de-identidade-rust`](angola-bilhete-de-identidade-rust/) | [README](angola-bilhete-de-identidade-rust/README.md) | [spec](angola-bilhete-de-identidade-rust/spec/index.md) |
| Swift | [`angola-bilhete-de-identidade-swift`](angola-bilhete-de-identidade-swift/) | [README](angola-bilhete-de-identidade-swift/README.md) | [spec](angola-bilhete-de-identidade-swift/spec/index.md) |
| TypeScript | [`angola-bilhete-de-identidade-typescript`](angola-bilhete-de-identidade-typescript/) | [README](angola-bilhete-de-identidade-typescript/README.md) | [spec](angola-bilhete-de-identidade-typescript/spec/index.md) |
| Zig | [`angola-bilhete-de-identidade-zig`](angola-bilhete-de-identidade-zig/) | [README](angola-bilhete-de-identidade-zig/README.md) | [spec](angola-bilhete-de-identidade-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).

/**
 * # Identity Card Number (BI) — Angola
 *
 * Validate the Identity Card Number (BI) of Angola (Número do Bilhete de Identidade (BI)).
 *
 * Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters
 * (in practice the letters of the issuing province, such as LA for Luanda), two version digits and
 * a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the
 * BI number.
 *
 * **Where to find it:** Printed on the Angolan identity card (Bilhete de Identidade) issued by the
 * national identification services, and used as the tax number on AGT documents.
 *
 * | | |
 * |---|---|
 * | Country | Angola (Angola), ISO 3166 code `AO` |
 * | Identifier | Identity Card Number (BI) |
 * | Native name | Número do Bilhete de Identidade (BI) |
 * | Check digit | none published; format rules only |
 *
 * ## Format
 *
 * Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters
 * (in practice the letters of the issuing province, such as LA for Luanda), two version digits and
 * a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the
 * BI number.
 *
 * ## Validation rules
 *
 * Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric
 * characters (in practice the letters of the issuing province, such as LA for Luanda), two version
 * digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit
 * algorithm is not published, so the shape is checked.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```ts
 * import { validate, AngolaBilheteDeIdentidade } from "@publicprojects/angola-bilhete-de-identidade-with-typescript";
 *
 * validate("000000000LA000"); // { valid: true }
 * AngolaBilheteDeIdentidade.parse("000000000LA000").value; // "000000000LA000"
 * ```
 *
 * This package is the TypeScript twin of the Rust crate `angola-bilhete-de-identidade`: same rules,
 * same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: never reported by this identifier.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```ts
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 */
export const ERROR_MESSAGES: Readonly<Record<ErrorKind, string>> = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * Thrown by {@link AngolaBilheteDeIdentidade.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```ts
 * try {
 *     AngolaBilheteDeIdentidade.parse("§00000000LA000");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;

    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        this.kind = kind;
    }
}

/** The one valid result, shared because it carries no data. */
const VALID: ValidationResult = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @throws TypeError when `value` is not a string.
 */
function requireString(value: unknown, name: string): string {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a Identity Card Number (BI) (Angola).
 *
 * Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric
 * characters (in practice the letters of the issuing province, such as LA for Luanda), two version
 * digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit
 * algorithm is not published, so the shape is checked.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @returns `{ valid: true }`, or `{ valid: false, error }` naming the first rule broken. A
 *   valid value is well formed; it is not proof that the identifier was issued.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("000000000LA000"); // { valid: true }
 * validate("§00000000LA000"); // { valid: false, error: "Characters" }
 * ```
 */
export function validate(value: string): ValidationResult {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * isValid("000000000LA000"); // true
 * isValid(""); // false
 * ```
 */
export function isValid(value: string): boolean {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link AngolaBilheteDeIdentidade} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("000000000LA000"); // "000000000LA000"
 * ```
 */
export function compact(value: string): string {
    return compactUnchecked(requireString(value, "compact"));
}

/**
 * A Identity Card Number (BI) (Angola) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link AngolaBilheteDeIdentidade.parse} and
 * {@link AngolaBilheteDeIdentidade.tryParse}, and both validate first, so holding a `AngolaBilheteDeIdentidade` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```ts
 * const id = AngolaBilheteDeIdentidade.parse("000000000LA000");
 * id.value; // "000000000LA000"
 * String(id); // "000000000LA000"
 * JSON.stringify({ id }); // "{\"id\":\"000000000LA000\"}"
 * ```
 */
export class AngolaBilheteDeIdentidade {
    readonly #value: string;

    private constructor(value: string) {
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @param value - The identifier as typed or stored.
     * @returns The validated identifier.
     * @throws {@link IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * AngolaBilheteDeIdentidade.parse("000000000LA000").value; // "000000000LA000"
     * ```
     */
    static parse(value: string): AngolaBilheteDeIdentidade {
        const normalized = compactUnchecked(requireString(value, "AngolaBilheteDeIdentidade.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new AngolaBilheteDeIdentidade(normalized);
    }

    /**
     * Like {@link AngolaBilheteDeIdentidade.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @param value - The identifier as typed or stored.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * AngolaBilheteDeIdentidade.tryParse("§00000000LA000"); // undefined
     * ```
     */
    static tryParse(value: string): AngolaBilheteDeIdentidade | undefined {
        const normalized = compactUnchecked(requireString(value, "AngolaBilheteDeIdentidade.tryParse"));
        return validateCompact(normalized) === null ? new AngolaBilheteDeIdentidade(normalized) : undefined;
    }

    /** The identifier in its {@link compact} form. */
    get value(): string {
        return this.#value;
    }

    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean {
        return other instanceof AngolaBilheteDeIdentidade && this.#value === other.#value;
    }

    /** The {@link compact} form, without separators. */
    toString(): string {
        return this.#value;
    }

    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!isUpperAlnum(s)) return "Characters";
    // Nine digits, two characters and three digits make fourteen.
    if (s.length !== 14) return "Length";
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    return isDigits(s.slice(0, 9)) && isDigits(s.slice(11)) ? null : "Structure";
}

/** Separators removed; see the exported `compact`. */
function compactUnchecked(value: string): string {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no runtime dependencies.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
function stripSeparators(value: string): string {
    return value.replace(/[ .\-/]/g, "");
}

/** True when `s` is non-empty and every character is an ASCII digit. */
function isDigits(s: string): boolean {
    return /^[0-9]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII digit or upper-case letter. */
function isUpperAlnum(s: string): boolean {
    return /^[0-9A-Z]+$/.test(s);
}

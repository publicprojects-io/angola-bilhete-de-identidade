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
 * ```js
 * import { validate, AngolaBilheteDeIdentidade } from "@publicprojects/angola-bilhete-de-identidade-with-javascript";
 *
 * validate("000000000LA000"); // { valid: true }
 * AngolaBilheteDeIdentidade.parse("000000000LA000").value; // "000000000LA000"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `angola-bilhete-de-identidade`: same rules,
 * same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link AngolaBilheteDeIdentidade.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a Identity Card Number (BI) (Angola): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("000000000LA000"); // { valid: true }
 * validate("§00000000LA000"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("000000000LA000"); // "000000000LA000"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A Identity Card Number (BI) (Angola) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link AngolaBilheteDeIdentidade.parse} or {@link AngolaBilheteDeIdentidade.tryParse}.
 */
export declare class AngolaBilheteDeIdentidade {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): AngolaBilheteDeIdentidade;
    /**
     * Like {@link AngolaBilheteDeIdentidade.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): AngolaBilheteDeIdentidade | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}

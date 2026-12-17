import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { AngolaBilheteDeIdentidade, compact, ERROR_MESSAGES, IdentifierError, isValid, validate } from "../src/index.js";

/** @typedef {import("../src/index.js").ValidationResult} ValidationResult */

/**
 * Every worked example in spec/index.md, with its documented result.
 *
 * @type {ReadonlyArray<readonly [string, ValidationResult]>}
 */
const WORKED = [
    ["000000000LA000", { valid: true }],
    ["000000000LA00", { valid: false, error: "Length" }],
    ["00000000ALA000", { valid: false, error: "Structure" }],
    ["000000000LA00A", { valid: false, error: "Structure" }],
    ["12345678901000", { valid: true }],
    ["§00000000LA000", { valid: false, error: "Characters" }],
];

describe("@publicprojects/angola-bilhete-de-identidade-with-javascript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        assert.deepEqual(validate("000000000LA000"), { valid: true });
        assert.equal(isValid("000000000LA000"), true);
        const id = AngolaBilheteDeIdentidade.parse("000000000LA000");
        assert.equal(id.value, compact("000000000LA000"));
        assert.equal(id.value, "000000000LA000");
        assert.equal(String(id), id.value);
        assert.equal(JSON.parse(JSON.stringify(id)), id.value);
        assert.equal(AngolaBilheteDeIdentidade.tryParse("000000000LA000")?.equals(id), true);
        assert.equal(AngolaBilheteDeIdentidade.parse(compact("000000000LA000")).equals(id), true);
        assert.equal(id.equals(null), false);
        assert.equal(id.equals(undefined), false);
        assert.equal(id.equals(id.value), false);
        assert.equal(id.equals({}), false);
    });

    for (const [value, expected] of WORKED) {
        test(`worked example ${JSON.stringify(value)}`, () => {
            assert.deepEqual(validate(value), expected);
            assert.equal(isValid(value), expected.valid);
            if (expected.valid) {
                assert.equal(AngolaBilheteDeIdentidade.parse(value).value, compact(value));
            } else {
                assert.throws(() => AngolaBilheteDeIdentidade.parse(value), { name: "IdentifierError", kind: expected.error });
                assert.equal(AngolaBilheteDeIdentidade.tryParse(value), undefined);
            }
        });
    }

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            assert.equal(compact(once), once);
            assert.deepEqual(validate(once), validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."000000000LA000"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                assert.doesNotThrow(() => validate(chars.join("")));
                assert.doesNotThrow(() => compact(chars.join("")));
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ", "𝟘"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                assert.doesNotThrow(() => validate(chars.join("")));
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                assert.doesNotThrow(() => validate(c.repeat(n)));
            }
        }
        // A lone surrogate is a JavaScript string too.
        assert.doesNotThrow(() => validate("\ud800" + "000000000LA000"));
    });

    test("errors name the rule and never echo the input", () => {
        assert.deepEqual(validate("§00000000LA000"), { valid: false, error: "Characters" });
        assert.throws(() => AngolaBilheteDeIdentidade.parse("§00000000LA000"), IdentifierError);
        try {
            AngolaBilheteDeIdentidade.parse("§00000000LA000");
            assert.fail("expected an IdentifierError");
        } catch (error) {
            assert.ok(error instanceof IdentifierError);
            assert.equal(error.kind, "Characters");
            assert.equal(error.message, ERROR_MESSAGES.Characters);
            assert.equal(error.message.includes("§"), false);
        }
        assert.equal(AngolaBilheteDeIdentidade.tryParse("§00000000LA000"), undefined);
        assert.equal(ERROR_MESSAGES.Checksum, "the check digit or check letter does not match");
        assert.equal(Object.isFrozen(ERROR_MESSAGES), true);
    });

    test("a value that is not a string is a programming error", () => {
        // @ts-expect-error: a number is not a string.
        assert.throws(() => validate(42), { name: "TypeError", message: /^validate:/ });
        // @ts-expect-error: a number is not a string.
        assert.throws(() => isValid(42), { name: "TypeError", message: /^isValid:/ });
        // @ts-expect-error: null is not a string.
        assert.throws(() => compact(null), { name: "TypeError", message: /^compact:/ });
        // @ts-expect-error: undefined is not a string.
        assert.throws(() => AngolaBilheteDeIdentidade.parse(undefined), { name: "TypeError", message: /^AngolaBilheteDeIdentidade\.parse:/ });
        // @ts-expect-error: undefined is not a string.
        assert.throws(() => AngolaBilheteDeIdentidade.tryParse(undefined), { name: "TypeError", message: /^AngolaBilheteDeIdentidade\.tryParse:/ });
    });

    test("the constructor is private", () => {
        // @ts-expect-error: the constructor is private.
        assert.throws(() => new AngolaBilheteDeIdentidade(Symbol("AngolaBilheteDeIdentidade"), "000000000LA000"), TypeError);
    });
});

describe("@publicprojects/angola-bilhete-de-identidade-with-javascript: scheme-specific cases", () => {
    test("covers worked cases", () => {
        assert.deepEqual(validate("000000000LA00"), { valid: false, error: "Length" });
        assert.deepEqual(validate("00000000ALA000"), { valid: false, error: "Structure" });
        assert.deepEqual(validate("000000000LA00A"), { valid: false, error: "Structure" });
        assert.deepEqual(validate("12345678901000"), { valid: true });
    });
});

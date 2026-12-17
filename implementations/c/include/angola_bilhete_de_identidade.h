/**
 * @file angola_bilhete_de_identidade.h
 * @brief Validate the Identity Card Number (BI) of Angola (Número do Bilhete de Identidade (BI)).
 *
 * Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters
 * (in practice the letters of the issuing province, such as LA for Luanda), two version digits and
 * a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the
 * BI number.
 *
 * Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric
 * characters (in practice the letters of the issuing province, such as LA for Luanda), two version
 * digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit
 * algorithm is not published, so the shape is checked.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS: a character outside the identifier's alphabet, such as
 *   a letter where only digits belong, a lower-case letter, or a symbol.
 * - ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH: too few or too many characters once separators are
 *   removed.
 * - ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE: a rule of the scheme is broken, such as an unassigned
 *   prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * Strings are NUL-terminated and read as bytes (UTF-8), exactly as the Rust crate reads its
 * &str. Every function is total: it returns for any string of any length and any bytes, never
 * reads or writes out of bounds, and keeps no state, so it is safe to call from any thread.
 *
 * This library is the C twin of the Rust crate angola-bilhete-de-identidade: same rules, same error
 * kinds, same worked examples. The contract is in spec/index.md.
 */
#ifndef ANGOLA_BILHETE_DE_IDENTIDADE_H
#define ANGOLA_BILHETE_DE_IDENTIDADE_H

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * The result of validation: ANGOLA_BILHETE_DE_IDENTIDADE_OK, or why the identifier failed (which
 * rule it broke).
 *
 * The error kinds are the same in every identifier library of this family, and match the Rust
 * crates' Error variants. Describe one with angola_bilhete_de_identidade_describe(); the
 * description never contains any part of the input, so it is safe to log.
 */
typedef enum angola_bilhete_de_identidade_result {
    /** Every rule passes: the value is well formed. */
    ANGOLA_BILHETE_DE_IDENTIDADE_OK = 0,
    /**
     * Characters: Characters that cannot appear in this identifier. For this identifier: a
     * character outside the identifier's alphabet, such as a letter where only digits belong, a
     * lower-case letter, or a symbol.
     */
    ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS = 1,
    /**
     * Length: The wrong number of characters. For this identifier: too few or too many characters
     * once separators are removed.
     */
    ANGOLA_BILHETE_DE_IDENTIDADE_LENGTH = 2,
    /**
     * Checksum: The check digit or check letter does not match. Never reported by this identifier;
     * it exists so that every identifier package has the same error kinds.
     */
    ANGOLA_BILHETE_DE_IDENTIDADE_CHECKSUM = 3,
    /**
     * Date: An embedded date of birth that is not a real calendar date. Never reported by this
     * identifier; it exists so that every identifier package has the same error kinds.
     */
    ANGOLA_BILHETE_DE_IDENTIDADE_DATE = 4,
    /**
     * Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
     * impossible serial). For this identifier: a rule of the scheme is broken, such as an
     * unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
     * never issued.
     */
    ANGOLA_BILHETE_DE_IDENTIDADE_STRUCTURE = 5,
} angola_bilhete_de_identidade_result;

/**
 * The size of angola_bilhete_de_identidade_value::compact: longer than the compact form of any
 * valid value.
 */
#define ANGOLA_BILHETE_DE_IDENTIDADE_VALUE_CAPACITY 64

/**
 * A Identity Card Number (BI) (Angola) that has passed angola_bilhete_de_identidade_validate(),
 * held in its compact form. Make one with angola_bilhete_de_identidade_parse(); two spellings of
 * one identifier give equal compact strings (compare them with strcmp).
 */
typedef struct angola_bilhete_de_identidade_value {
    /** The compact form, NUL-terminated. */
    char compact[ANGOLA_BILHETE_DE_IDENTIDADE_VALUE_CAPACITY];
} angola_bilhete_de_identidade_value;

/**
 * Validates a Identity Card Number (BI) (Angola). The value is first reduced to its compact form
 * (see angola_bilhete_de_identidade_compact()); the rules then run in order and the first one
 * broken is returned. A passing value is well formed; it is not proof that the identifier was
 * issued.
 *
 * @param value A NUL-terminated string, read as UTF-8 bytes. NULL is rejected as
 *              ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS.
 * @return ANGOLA_BILHETE_DE_IDENTIDADE_OK when every rule passes, otherwise the kind of the first
 *     rule broken.
 */
angola_bilhete_de_identidade_result angola_bilhete_de_identidade_validate(const char *value);

/**
 * True when angola_bilhete_de_identidade_validate() returns ANGOLA_BILHETE_DE_IDENTIDADE_OK.
 *
 * @param value A NUL-terminated string, or NULL (which is not valid).
 */
bool angola_bilhete_de_identidade_is_valid(const char *value);

/**
 * As angola_bilhete_de_identidade_validate(), for a string given by its bytes and length rather
 * than NUL-terminated, so
 * it may contain NUL bytes (which no identifier allows).
 *
 * @param value  The bytes of the string; NULL is rejected as
 *               ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS.
 * @param length The number of bytes.
 */
angola_bilhete_de_identidade_result angola_bilhete_de_identidade_validate_n(const char *value, size_t length);

/**
 * True when angola_bilhete_de_identidade_validate_n() returns ANGOLA_BILHETE_DE_IDENTIDADE_OK.
 *
 * @param value  The bytes of the string, or NULL (which is not valid).
 * @param length The number of bytes.
 */
bool angola_bilhete_de_identidade_is_valid_n(const char *value, size_t length);

/**
 * Writes the form that is validated and stored. The identifier with its separators (space, dot,
 * dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
 * decides whether a value is acceptable. Applying it twice gives the same result as applying it
 * once.
 *
 * It behaves like snprintf: it returns the length of the whole compact form (without the NUL)
 * and, when out_size is not zero, writes as much of it as fits in out_size - 1 bytes followed by
 * a NUL. The result was cut short exactly when the return value is out_size or more; a cut may
 * fall inside a multi-byte character. Nothing is written when out_size is zero.
 *
 * @param value    A NUL-terminated string; NULL compacts to the empty string.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t angola_bilhete_de_identidade_compact(const char *value, char *out, size_t out_size);

/**
 * As angola_bilhete_de_identidade_compact(), for a string given by its bytes and length rather than
 * NUL-terminated. A NUL
 * byte in the value is kept in the compact form like any other non-separator byte, so use the
 * returned length rather than strlen on the result.
 *
 * @param value    The bytes of the string; NULL compacts to the empty string.
 * @param length   The number of bytes.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t angola_bilhete_de_identidade_compact_n(const char *value, size_t length, char *out, size_t out_size);

/**
 * Validates the value as angola_bilhete_de_identidade_validate() does and, when it is valid, keeps
 * its compact form.
 *
 * @param value A NUL-terminated string, or NULL (rejected as
 *              ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS).
 * @param out   Receives the compact form when the result is ANGOLA_BILHETE_DE_IDENTIDADE_OK, and
 *              the empty string
 *              otherwise; NULL is rejected as ANGOLA_BILHETE_DE_IDENTIDADE_CHARACTERS.
 * @return The same result as angola_bilhete_de_identidade_validate().
 */
angola_bilhete_de_identidade_result angola_bilhete_de_identidade_parse(const char *value, angola_bilhete_de_identidade_value *out);

/**
 * A short lower-case description of a result, the same text as the Rust crate's Display for
 * the matching Error (and "valid" for ANGOLA_BILHETE_DE_IDENTIDADE_OK). It never contains any part
 * of the input.
 *
 * @param result A angola_bilhete_de_identidade_result value.
 * @return A static string; "unknown result" for a value outside the enum.
 */
const char *angola_bilhete_de_identidade_describe(angola_bilhete_de_identidade_result result);

#ifdef __cplusplus
}
#endif

#endif /* ANGOLA_BILHETE_DE_IDENTIDADE_H */

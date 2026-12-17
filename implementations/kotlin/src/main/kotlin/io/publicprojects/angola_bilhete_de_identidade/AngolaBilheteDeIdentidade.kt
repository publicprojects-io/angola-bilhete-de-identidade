package io.publicprojects.angola_bilhete_de_identidade

/**
 * A Identity Card Number (BI) (Angola) that has passed validate, held in its compact form; its
 * companion object holds the functions that validate one.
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
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `angola-bilhete-de-identidade`: same rules,
 * same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * AngolaBilheteDeIdentidade.validate("000000000LA000") // null
 * AngolaBilheteDeIdentidade.parse("000000000LA000").value // "000000000LA000"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class AngolaBilheteDeIdentidade private constructor(val value: String) : Comparable<AngolaBilheteDeIdentidade> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is AngolaBilheteDeIdentidade && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: AngolaBilheteDeIdentidade): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a Identity Card Number (BI) (Angola). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.STRUCTURE]: a rule of the scheme is broken, such as an unassigned prefix, a
         *   reserved block, a region code that does not exist, or a serial that is never issued.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [AngolaBilheteDeIdentidade] stores its result. It never
         * fails on a string: validation, not normalization, decides whether a value is acceptable.
         * Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): AngolaBilheteDeIdentidade {
            validate(value)?.let { throw IdentifierException(it) }
            return AngolaBilheteDeIdentidade(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): AngolaBilheteDeIdentidade? = if (isValid(value)) AngolaBilheteDeIdentidade(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        private fun validateCompact(s: String): ErrorKind? {
            // Only digits and upper-case letters may appear once separators are removed.
            if (!isUpperAlnum(s)) {
                return ErrorKind.CHARACTERS
            }
            // Nine digits, two characters and three digits make fourteen.
            if (s.length != 14) {
                return ErrorKind.LENGTH
            }
            // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
            // calls them alphanumeric). A letter elsewhere is a Structure error.
            return if (isDigits(s.substring(0, 9)) && isDigits(s.substring(11))) null else ErrorKind.STRUCTURE
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/** True when [s] is non-empty and every character is an ASCII digit or upper-case letter. */
private fun isUpperAlnum(s: String): Boolean =
    s.isNotEmpty() && s.all { it in '0'..'9' || it in 'A'..'Z' }

/**
 * Validate the Identity Card Number (BI) of Angola (Número do Bilhete de Identidade (BI)).
 *
 * <p>Fourteen characters under Law 3/21: a nine-digit sequential number, two alphanumeric characters
 * (in practice the letters of the issuing province, such as LA for Luanda), two version digits and
 * a check digit whose algorithm is not published. A citizen's tax number (NIF) is the same as the
 * BI number.
 *
 * <p>Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two alphanumeric
 * characters (in practice the letters of the issuing province, such as LA for Luanda), two version
 * digits and a check digit. The same number is a citizen's tax number (NIF). The check-digit
 * algorithm is not published, so the shape is checked.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 *   <li>{@link ErrorKind#STRUCTURE}: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code angola-bilhete-de-identidade}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.angola_bilhete_de_identidade;

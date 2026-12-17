// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.angola_bilhete_de_identidade;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class AngolaBilheteDeIdentidadeReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    void tutorial1() {
        String typed = "000000000LA000";
        if (AngolaBilheteDeIdentidade.validate(typed).isEmpty()) {
            // Accept the value.
        }
        assertTrue(AngolaBilheteDeIdentidade.isValid(typed));
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    void tutorial2() {
        java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
                case CHARACTERS -> "This number contains characters that are not allowed.";
                case LENGTH -> "This number has the wrong number of characters.";
                case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
                case DATE -> "The date of birth in this number is not a real date.";
                case STRUCTURE -> "This number does not follow the issuing rules.";
        };

        Optional<ErrorKind> error = AngolaBilheteDeIdentidade.validate("\u00a700000000LA000");
        assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
    }

    /** README: 3. Keep the validated value */
    @Test
    void tutorial3() {
        AngolaBilheteDeIdentidade id = AngolaBilheteDeIdentidade.parse("000000000LA000");
        assertEquals("000000000LA000", id.value());
        assertEquals("stored 14 characters", "stored " + id.value().length() + " characters");
    }

    /** README: 4. Normalize before storing */
    @Test
    void tutorial4() {
        assertEquals("000000000LA000", AngolaBilheteDeIdentidade.compact("000000000LA000"));
    }

    /** README: 5. Check many values at once */
    @Test
    void tutorial5() {
        List<String> inputs = List.of("000000000LA000", "\u00a700000000LA000", "");
        List<String> accepted = inputs.stream().filter(AngolaBilheteDeIdentidade::isValid).toList();
        assertEquals(List.of("000000000LA000"), accepted);

        long problems = inputs.stream().map(AngolaBilheteDeIdentidade::validate).filter(Optional::isPresent).count();
        assertEquals(2, problems);
    }

    /** README: 6. Catch an invalid value */
    @Test
    void tutorial6() {
        IdentifierException thrown = assertThrows(IdentifierException.class, () -> AngolaBilheteDeIdentidade.parse("\u00a700000000LA000"));
        assertEquals(ErrorKind.CHARACTERS, thrown.kind());
        assertTrue(AngolaBilheteDeIdentidade.tryParse("\u00a700000000LA000").isEmpty());
    }
}

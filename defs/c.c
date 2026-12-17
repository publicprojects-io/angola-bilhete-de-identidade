// ==== angola-bilhete-de-identidade
static E validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // Nine digits, two characters and three digits make fourteen.
    if (n != 14) {
        return E_LENGTH;
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    if (is_digits(s, 9) && is_digits(s + 11, n - 11)) {
        return E_OK;
    }
    return E_STRUCTURE;
}
// TESTS
static void test_covers_worked_cases(void) {
    expect("000000000LA00", E_LENGTH);
    expect("00000000ALA000", E_STRUCTURE);
    expect("000000000LA00A", E_STRUCTURE);
    expect("12345678901000", E_OK);
}

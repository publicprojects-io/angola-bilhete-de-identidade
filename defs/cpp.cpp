// ==== angola-bilhete-de-identidade
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!is_upper_alnum(s)) {
        return error_kind::characters;
    }
    // Nine digits, two characters and three digits make fourteen.
    if (s.size() != 14) {
        return error_kind::length;
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    if (is_digits(s.substr(0, 9)) && is_digits(s.substr(11))) {
        return std::nullopt;
    }
    return error_kind::structure;
}
// TESTS
void test_covers_worked_cases() {
    expect("000000000LA00", error_kind::length);
    expect("00000000ALA000", error_kind::structure);
    expect("000000000LA00A", error_kind::structure);
    expect("12345678901000", std::nullopt);
}

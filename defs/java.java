// ==== angola-bilhete-de-identidade
private static ErrorKind validateCompact(String s) {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS;
    }
    // Nine digits, two characters and three digits make fourteen.
    if (s.length() != 14) {
        return ErrorKind.LENGTH;
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    return isDigits(s.substring(0, 9)) && isDigits(s.substring(11)) ? null : ErrorKind.STRUCTURE;
}
// TESTS
@Test
void coversWorkedCases() {
    expect("000000000LA00", ErrorKind.LENGTH);
    expect("00000000ALA000", ErrorKind.STRUCTURE);
    expect("000000000LA00A", ErrorKind.STRUCTURE);
    expect("12345678901000", null);
}

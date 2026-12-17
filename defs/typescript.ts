// ==== angola-bilhete-de-identidade
function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!isUpperAlnum(s)) return "Characters";
    // Nine digits, two characters and three digits make fourteen.
    if (s.length !== 14) return "Length";
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    return isDigits(s.slice(0, 9)) && isDigits(s.slice(11)) ? null : "Structure";
}
// TESTS
test("covers worked cases", () => {
    expect(validate("000000000LA00")).toEqual({ valid: false, error: "Length" });
    expect(validate("00000000ALA000")).toEqual({ valid: false, error: "Structure" });
    expect(validate("000000000LA00A")).toEqual({ valid: false, error: "Structure" });
    expect(validate("12345678901000")).toEqual({ valid: true });
});

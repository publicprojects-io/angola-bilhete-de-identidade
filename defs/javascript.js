// ==== angola-bilhete-de-identidade
function validateCompact(s) {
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
    assert.deepEqual(validate("000000000LA00"), { valid: false, error: "Length" });
    assert.deepEqual(validate("00000000ALA000"), { valid: false, error: "Structure" });
    assert.deepEqual(validate("000000000LA00A"), { valid: false, error: "Structure" });
    assert.deepEqual(validate("12345678901000"), { valid: true });
});

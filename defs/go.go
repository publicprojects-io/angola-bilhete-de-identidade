// ==== angola-bilhete-de-identidade
func validateCompact(s string) ErrorKind {
	// Only digits and upper-case letters may appear once separators are removed.
	if !isUpperAlnum(s) {
		return Characters
	}
	// Nine digits, two characters and three digits make fourteen.
	if len(s) != 14 {
		return Length
	}
	// Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
	// calls them alphanumeric). A letter elsewhere is a Structure error.
	if isDigits(s[:9]) && isDigits(s[11:]) {
		return none
	}
	return Structure
}
// TESTS
func TestCoversWorkedCases(t *testing.T) {
	expect(t, "000000000LA00", Length)
	expect(t, "00000000ALA000", Structure)
	expect(t, "000000000LA00A", Structure)
	expect(t, "12345678901000", none)
}

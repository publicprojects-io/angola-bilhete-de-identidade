// ==== angola-bilhete-de-identidade
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Only digits and upper-case letters may appear once separators are removed.
    if !isUpperAlnum(s) {
        return .characters
    }
    // Nine digits, two characters and three digits make fourteen.
    if s.count != 14 {
        return .length
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    if isDigits(s[..<9]) && isDigits(s[11...]) {
        return nil
    }
    return .structure
}
// TESTS
func testCoversWorkedCases() {
    expect("000000000LA00", .length)
    expect("00000000ALA000", .structure)
    expect("000000000LA00A", .structure)
    expect("12345678901000", nil)
}

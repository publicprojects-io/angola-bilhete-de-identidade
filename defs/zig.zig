// ==== angola-bilhete-de-identidade
/// The longest compact form a valid value can have.
const max_compact_length: usize = 14;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear once separators are removed.
    if (!isUpperAlnum(s)) return .characters;
    // Nine digits, two characters and three digits make fourteen.
    if (s.len != 14) return .length;
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    if (isDigits(s[0..9]) and isDigits(s[11..])) return null;
    return .structure;
}
// TESTS
test "covers_worked_cases" {
    try expect("000000000LA00", .length);
    try expect("00000000ALA000", .structure);
    try expect("000000000LA00A", .structure);
    try expect("12345678901000", null);
}

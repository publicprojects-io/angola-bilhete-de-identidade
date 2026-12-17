// ==== angola-bilhete-de-identidade
// EXAMPLE: "000000000LA000"
/// Fourteen characters (Law 3/21, article 9): a nine-digit sequential number, two
/// alphanumeric characters (in practice the letters of the issuing province, such as LA for
/// Luanda), two version digits and a check digit. The same number is a citizen's tax number
/// (NIF). The check-digit algorithm is not published, so the shape is checked.
fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear once separators are removed.
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // Nine digits, two characters and three digits make fourteen.
    if s.len() != 14 {
        return Err(E::Length);
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    if is_digits(&s[..9]) && is_digits(&s[11..]) { Ok(()) } else { Err(E::Structure) }
}
// TESTS
#[test]
fn covers_worked_cases() {
    assert_eq!(validate("000000000LA00"), Err(E::Length));
    assert_eq!(validate("00000000ALA000"), Err(E::Structure));
    assert_eq!(validate("000000000LA00A"), Err(E::Structure));
    assert_eq!(validate("12345678901000"), Ok(()));
}

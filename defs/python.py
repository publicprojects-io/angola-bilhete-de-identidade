# ==== angola-bilhete-de-identidade
def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits and upper-case letters may appear once separators are removed.
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # Nine digits, two characters and three digits make fourteen.
    if len(s) != 14:
        return ErrorKind.LENGTH
    # Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    # calls them alphanumeric). A letter elsewhere is a Structure error.
    return None if _is_digits(s[:9]) and _is_digits(s[11:]) else ErrorKind.STRUCTURE
# TESTS
def test_covers_worked_cases() -> None:
    expect("000000000LA00", ErrorKind.LENGTH)
    expect("00000000ALA000", ErrorKind.STRUCTURE)
    expect("000000000LA00A", ErrorKind.STRUCTURE)
    expect("12345678901000", None)

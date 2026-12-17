// ==== angola-bilhete-de-identidade
private static function validateCompact(string $s): ?ErrorKind
{
    // Only digits and upper-case letters may appear once separators are removed.
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // Nine digits, two characters and three digits make fourteen.
    if (strlen($s) !== 14) {
        return ErrorKind::Length;
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    return self::isDigits(substr($s, 0, 9)) && self::isDigits(substr($s, 11)) ? null : ErrorKind::Structure;
}
// TESTS
public function testCoversWorkedCases(): void
{
    $this->expect('000000000LA00', ErrorKind::Length);
    $this->expect('00000000ALA000', ErrorKind::Structure);
    $this->expect('000000000LA00A', ErrorKind::Structure);
    $this->expect('12345678901000', null);
}

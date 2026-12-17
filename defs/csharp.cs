// ==== angola-bilhete-de-identidade
private static E? ValidateCompact(string s)
{
    // Only digits and upper-case letters may appear once separators are removed.
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // Nine digits, two characters and three digits make fourteen.
    if (s.Length != 14)
    {
        return E.Length;
    }
    // Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    // calls them alphanumeric). A letter elsewhere is a Structure error.
    return IsDigits(s[..9]) && IsDigits(s[11..]) ? null : E.Structure;
}
// TESTS
/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("000000000LA00"));
    Assert.Equal(E.Structure, Id.Validate("00000000ALA000"));
    Assert.Equal(E.Structure, Id.Validate("000000000LA00A"));
    Assert.Null(Id.Validate("12345678901000"));
}

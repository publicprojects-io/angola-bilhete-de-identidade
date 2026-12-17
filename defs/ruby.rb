# ==== angola-bilhete-de-identidade
def validate_compact(s)
  # Only digits and upper-case letters may appear once separators are removed.
  return :characters unless is_upper_alnum(s)
  # Nine digits, two characters and three digits make fourteen.
  return :length if s.length != 14

  # Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
  # calls them alphanumeric). A letter elsewhere is a Structure error.
  is_digits(s[0...9]) && is_digits(s[11..]) ? nil : :structure
end
# TESTS
def test_covers_worked_cases
  assert_kind "000000000LA00", :length
  assert_kind "00000000ALA000", :structure
  assert_kind "000000000LA00A", :structure
  assert_kind "12345678901000", nil
end

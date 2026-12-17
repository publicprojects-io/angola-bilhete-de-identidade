# ==== angola-bilhete-de-identidade
defp validate_compact(s) do
  cond do
    # Only digits and upper-case letters may appear once separators are removed.
    not is_upper_alnum(s) ->
      {:error, :characters}

    # Nine digits, two characters and three digits make fourteen.
    byte_size(s) != 14 ->
      {:error, :length}

    # Positions 0-8 and 11-13 are digits; positions 9-10 may be letters or digits (the law
    # calls them alphanumeric). A letter elsewhere is a Structure error.
    is_digits(binary_part(s, 0, 9)) and is_digits(binary_part(s, 11, 3)) ->
      :ok

    true ->
      {:error, :structure}
  end
end
# TESTS
test "covers worked cases" do
  expect("000000000LA00", :length)
  expect("00000000ALA000", :structure)
  expect("000000000LA00A", :structure)
  expect("12345678901000", :ok)
end

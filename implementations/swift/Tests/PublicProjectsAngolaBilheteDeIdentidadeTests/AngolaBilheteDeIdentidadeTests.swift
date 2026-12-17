import Foundation
import XCTest
import PublicProjectsAngolaBilheteDeIdentidade

final class AngolaBilheteDeIdentidadeTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("000000000LA000", nil),
        ("000000000LA00", .length),
        ("00000000ALA000", .structure),
        ("000000000LA00A", .structure),
        ("12345678901000", nil),
        ("§00000000LA000", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(AngolaBilheteDeIdentidade.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("000000000LA000", nil)
        XCTAssertTrue(AngolaBilheteDeIdentidade.isValid("000000000LA000"))
        let id = try AngolaBilheteDeIdentidade.parse("000000000LA000")
        sameBytes(id.value, AngolaBilheteDeIdentidade.compact("000000000LA000"))
        sameBytes(id.value, "000000000LA000")
        sameBytes(id.description, id.value)
        XCTAssertEqual(AngolaBilheteDeIdentidade("000000000LA000"), id)
        XCTAssertEqual(AngolaBilheteDeIdentidade(id.description), id)
        XCTAssertEqual(try AngolaBilheteDeIdentidade.parse(AngolaBilheteDeIdentidade.compact("000000000LA000")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try AngolaBilheteDeIdentidade.parse(AngolaBilheteDeIdentidade.compact("000000000LA000"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"000000000LA000\"]")
        XCTAssertEqual(try JSONDecoder().decode([AngolaBilheteDeIdentidade].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([AngolaBilheteDeIdentidade].self, from: Data("[\"§00000000LA000\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(AngolaBilheteDeIdentidade.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(AngolaBilheteDeIdentidade(value) == nil, want != nil)
            do {
                let id = try AngolaBilheteDeIdentidade.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, AngolaBilheteDeIdentidade.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = AngolaBilheteDeIdentidade.compact(value)
            sameBytes(AngolaBilheteDeIdentidade.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("000000000LA000".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = AngolaBilheteDeIdentidade.validate(value)
                _ = AngolaBilheteDeIdentidade.compact(value)
                _ = AngolaBilheteDeIdentidade(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = AngolaBilheteDeIdentidade.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = AngolaBilheteDeIdentidade.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = AngolaBilheteDeIdentidade.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = AngolaBilheteDeIdentidade.validate("§00000000LA000")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testCoversWorkedCases() {
        expect("000000000LA00", .length)
        expect("00000000ALA000", .structure)
        expect("000000000LA00A", .structure)
        expect("12345678901000", nil)
    }
}

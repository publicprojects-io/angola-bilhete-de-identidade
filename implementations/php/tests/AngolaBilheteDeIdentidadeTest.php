<?php

declare(strict_types=1);

namespace PublicProjects\AngolaBilheteDeIdentidade\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\AngolaBilheteDeIdentidade\ErrorKind;
use PublicProjects\AngolaBilheteDeIdentidade\IdentifierException;
use PublicProjects\AngolaBilheteDeIdentidade\AngolaBilheteDeIdentidade;

final class AngolaBilheteDeIdentidadeTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['000000000LA000', null],
            ['000000000LA00', ErrorKind::Length],
            ['00000000ALA000', ErrorKind::Structure],
            ['000000000LA00A', ErrorKind::Structure],
            ['12345678901000', null],
            ['§00000000LA000', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, AngolaBilheteDeIdentidade::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('000000000LA000', null);
        self::assertTrue(AngolaBilheteDeIdentidade::isValid('000000000LA000'));
        $id = AngolaBilheteDeIdentidade::parse('000000000LA000');
        self::assertSame(AngolaBilheteDeIdentidade::compact('000000000LA000'), $id->value());
        self::assertSame('000000000LA000', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = AngolaBilheteDeIdentidade::tryParse('000000000LA000');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(AngolaBilheteDeIdentidade::parse(AngolaBilheteDeIdentidade::compact('000000000LA000'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"000000000LA000"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, AngolaBilheteDeIdentidade::isValid($value));
        if ($expected === null) {
            self::assertSame(AngolaBilheteDeIdentidade::compact($value), AngolaBilheteDeIdentidade::parse($value)->value());
        } else {
            try {
                AngolaBilheteDeIdentidade::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(AngolaBilheteDeIdentidade::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = AngolaBilheteDeIdentidade::compact($value);
        self::assertSame($once, AngolaBilheteDeIdentidade::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '000000000LA000', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = AngolaBilheteDeIdentidade::validate($value);
            self::assertSame($result === null, AngolaBilheteDeIdentidade::isValid($value));
            $once = AngolaBilheteDeIdentidade::compact($value);
            self::assertSame($once, AngolaBilheteDeIdentidade::compact($once));
            self::assertSame($result, AngolaBilheteDeIdentidade::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§00000000LA000', ErrorKind::Characters);
        try {
            AngolaBilheteDeIdentidade::parse('§00000000LA000');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testCoversWorkedCases(): void
    {
        $this->expect('000000000LA00', ErrorKind::Length);
        $this->expect('00000000ALA000', ErrorKind::Structure);
        $this->expect('000000000LA00A', ErrorKind::Structure);
        $this->expect('12345678901000', null);
    }
}

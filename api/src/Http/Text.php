<?php

declare(strict_types=1);

namespace BrassBand\Http;

// Tidies a one-line text typed by a member before it is checked and saved:
// removes invisible control characters, and the spaces of any kind at both
// ends (including the non-breaking space, which PHP's trim() leaves in place).
// One invisible character stays: the joiner that makes one emoji of two (a
// cook is a person and a pan), and only there, so that nothing hides in a
// nickname (issue #84).
//
// FieldErrors checks the cleaned text; save the cleaned text too:
//
//   $name = Text::clean($input->name);
final class Text
{
    // U+200D without an emoji on each side. Before it, an emoji may carry the
    // sign of its colour version (U+FE0F) or a skin tone. The arrow U+2194 is
    // the one emoji that Unicode files among the mathematical signs.
    private const LONE_JOINER = '/(?<![\p{So}\x{FE0F}\x{1F3FB}-\x{1F3FF}])\x{200D}|\x{200D}(?![\p{So}\x{2194}])/u';

    // The same for a text of several lines (an address): line breaks are kept,
    // each line is tidied, and blank lines at both ends are dropped.
    public static function cleanLines(string $text): string
    {
        $lines = array_map(self::clean(...), preg_split('/\R/u', $text) ?: []);

        return trim(implode("\n", $lines), "\n");
    }

    public static function clean(string $text): string
    {
        $text = preg_replace('/(?:(?!\x{200D})\p{C})+/u', '', $text) ?? '';
        $text = preg_replace(self::LONE_JOINER, '', $text) ?? '';

        return preg_replace('/^[\s\p{Z}]+|[\s\p{Z}]+$/u', '', $text) ?? '';
    }

    // A text as it is compared without case or accents: "Fanfare Déchaînée"
    // gives "fanfare dechainee". A Mac writes "é" as an "e" followed by its
    // accent: the accent alone is dropped, so that both spellings agree.
    public static function plain(string $text): string
    {
        return strtr(mb_strtolower((string) preg_replace('/\p{Mn}+/u', '', $text)), self::UNACCENTED);
    }

    private const UNACCENTED = [
        'à' => 'a', 'á' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'å' => 'a', 'æ' => 'ae',
        'ç' => 'c', 'è' => 'e', 'é' => 'e', 'ê' => 'e', 'ë' => 'e',
        'ì' => 'i', 'í' => 'i', 'î' => 'i', 'ï' => 'i', 'ñ' => 'n',
        'ò' => 'o', 'ó' => 'o', 'ô' => 'o', 'õ' => 'o', 'ö' => 'o', 'ø' => 'o', 'œ' => 'oe',
        'ù' => 'u', 'ú' => 'u', 'û' => 'u', 'ü' => 'u', 'ý' => 'y', 'ÿ' => 'y', 'ß' => 'ss',
    ];
}

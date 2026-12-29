import sys
import tempfile
import unittest
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from hangul_diacritics import (
    CGJ_CP,
    combining_mark_codepoints_from_font,
    dakuten_mark_label,
    iter_dakuten_codepoints,
    load_dakuten_marks,
    load_dakuten_marks_from_stack,
)
from kana_yi_diacritics import kana_representative_mark_points


class Unicode18MarksTest(unittest.TestCase):
    def test_inventory_uses_unicode_18_and_excludes_other_categories(self):
        cmap = {
            cp: "glyph"
            for cp in (
                0x1ADE,  # New in Unicode 18
                0x1ACF,  # New in Unicode 17
                0x0301,
                0x034F,
                0x0903,  # Mc
                0x20DD,  # Me
                0x180B,
                0x180F,
                0xFE0F,
                0xE0100,
                0x1AF1,  # Unassigned
            )
        }
        self.assertEqual(
            iter_dakuten_codepoints(cmap), [0x0301, 0x034F, 0x1ACF, 0x1ADE]
        )

    def test_new_mark_label_uses_unicode_18_name(self):
        self.assertEqual(
            dakuten_mark_label(0x1ADE), ("\u1ade", "COMBINING GRAVE-DOT", "GRAVEDOT")
        )

    def test_new_mark_is_loaded_from_font_and_included_in_cmap_inventory(self):
        pen = TTGlyphPen(None)
        pen.moveTo((0, 0))
        pen.lineTo((100, 0))
        pen.lineTo((100, 100))
        pen.lineTo((0, 100))
        pen.closePath()
        builder = FontBuilder(1000, isTTF=True)
        builder.setupGlyphOrder([".notdef", "mark", "spacing"])
        builder.setupCharacterMap({0x1ADE: "mark", 0x0903: "spacing"})
        builder.setupGlyf(
            {
                ".notdef": TTGlyphPen(None).glyph(),
                "mark": pen.glyph(),
                "spacing": TTGlyphPen(None).glyph(),
            }
        )
        builder.setupHorizontalMetrics(
            {".notdef": (500, 0), "mark": (0, 0), "spacing": (500, 0)}
        )
        builder.setupHorizontalHeader(ascent=800, descent=-200)
        builder.setupNameTable({"familyName": "Test", "styleName": "Regular"})
        builder.setupOS2()
        builder.setupPost()
        with tempfile.TemporaryDirectory() as temp_dir:
            path = str(Path(temp_dir) / "marks.ttf")
            builder.save(path)
            self.assertEqual(combining_mark_codepoints_from_font(path), [0x1ADE])
            cps, glyphs = load_dakuten_marks(path, 1000)
            stack_cps, stack_glyphs = load_dakuten_marks_from_stack([path], 1000)
        self.assertEqual(cps, [0x1ADE])
        self.assertEqual(set(glyphs), {0x1ADE})
        self.assertEqual(stack_cps, [CGJ_CP, 0x1ADE])
        self.assertEqual(set(stack_glyphs), {CGJ_CP, 0x1ADE})
        self.assertTrue(kana_representative_mark_points(stack_glyphs))


if __name__ == "__main__":
    unittest.main()

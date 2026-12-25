#!/usr/bin/env python3

import json
import subprocess
import sys
import unittest
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL_ROOT / "scripts"))

import lookup


class FrameAtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.database = lookup.load_database()
        cls.styles = cls.database["styles"]
        cls.by_id = {style["id"]: style for style in cls.styles}

    def test_source_counts_and_unique_entries(self):
        self.assertEqual(len(self.styles), 32)
        self.assertEqual(len(self.by_id), 32)
        self.assertEqual(len({style["name"] for style in self.styles}), 32)
        self.assertEqual(sum(len(style["images"]) for style in self.styles), 33)
        prompt_groups = (
            sum(bool(style["style"]) for style in self.styles)
            + sum(len(style["scenes"]) for style in self.styles)
            + sum(bool(style["video"]) for style in self.styles if style["id"].startswith("2"))
            + sum(bool(style["negative"]) for style in self.styles)
        )
        motion_suggestions = sum(
            bool(style["video"]) for style in self.styles if style["id"].startswith("1")
        )
        self.assertEqual(prompt_groups, 103)
        self.assertEqual(motion_suggestions, 13)
        self.assertEqual(self.database["counts"]["prompt_groups"], prompt_groups)
        self.assertEqual(self.database["counts"]["motion_suggestions"], motion_suggestions)

    def test_every_style_resolves_by_id_chinese_and_english_name(self):
        for style in self.styles:
            with self.subTest(style=style["id"], mode="id"):
                self.assertEqual(lookup.resolve_style(self.styles, style["id"])["id"], style["id"])
            with self.subTest(style=style["id"], mode="Chinese"):
                self.assertEqual(lookup.resolve_style(self.styles, style["name"])["id"], style["id"])
            with self.subTest(style=style["id"], mode="English"):
                self.assertEqual(lookup.resolve_style(self.styles, style["en"])["id"], style["id"])

    def test_natural_requests_and_aliases(self):
        cases = {
            "用逆光绘本奇幻画风画一只森林灵兽": "216",
            "我想要高精材质童话3D，主体换成星月女巫": "219",
            "VOL. 02 / 16": "216",
            "手工剪纸拼贴动画": "111",
            "手工雕塑粘土定格": "103",
            "波斯细密画": "213",
            "Contemporary Graphic Gouache Illustration": "101",
        }
        for query, expected_id in cases.items():
            with self.subTest(query=query):
                self.assertEqual(lookup.resolve_style(self.styles, query)["id"], expected_id)

    def test_ambiguous_query_never_auto_selects(self):
        with self.assertRaises(lookup.AmbiguousMatch) as context:
            lookup.resolve_style(self.styles, "水粉")
        ids = {style["id"] for style, _ in context.exception.matches}
        self.assertTrue({"101", "210", "217"}.issubset(ids))

    def test_unknown_query_is_not_fabricated(self):
        with self.assertRaises(lookup.NoMatch):
            lookup.resolve_style(self.styles, "完全不存在的量子麻花风")

    def test_markdown_contains_every_original_prompt(self):
        for style in self.styles:
            with self.subTest(style=style["id"]):
                rendered = lookup.render_markdown(style)
                self.assertIn(style["style"], rendered)
                for scene in style["scenes"]:
                    self.assertIn(scene, rendered)
                if style["video"]:
                    self.assertIn(style["video"], rendered)
                if style["negative"]:
                    self.assertIn(style["negative"], rendered)
                else:
                    self.assertIn("原库未提供负面提示词。", rendered)
        self.assertEqual(self.by_id["202"]["scenes"].__len__(), 2)
        self.assertIn("### 参考图 2", lookup.render_markdown(self.by_id["202"]))

    def test_cli_json_returns_exact_source_record(self):
        result = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "lookup.py"), "get", "216", "--format", "json"],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(json.loads(result.stdout), self.by_id["216"])

    def test_cli_exit_codes(self):
        ambiguous = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "lookup.py"), "get", "水粉"],
            capture_output=True,
            text=True,
        )
        self.assertEqual(ambiguous.returncode, 3)
        missing = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "lookup.py"), "get", "完全不存在的量子麻花风"],
            capture_output=True,
            text=True,
        )
        self.assertEqual(missing.returncode, 2)

    def test_list_and_stats_cover_full_library(self):
        listed = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "lookup.py"), "list", "--format", "json"],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(len(json.loads(listed.stdout)), 32)
        stats = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "lookup.py"), "stats", "--format", "json"],
            check=True,
            capture_output=True,
            text=True,
        )
        payload = json.loads(stats.stdout)
        self.assertEqual(payload["counts"]["styles"], 32)
        self.assertEqual(payload["license"]["status"], "not-specified")


if __name__ == "__main__":
    unittest.main(verbosity=2)

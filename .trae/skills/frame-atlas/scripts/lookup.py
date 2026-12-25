#!/usr/bin/env python3
"""Deterministic lookup for the bundled Frame Atlas prompt database."""

import argparse
import json
import sys
import unicodedata
from pathlib import Path
from urllib.parse import urljoin

SKILL_ROOT = Path(__file__).resolve().parents[1]
DATABASE_PATH = SKILL_ROOT / "data" / "atlas.json"
SITE_URL = "https://lhlgithub.github.io/frame-atlas/"


class NoMatch(Exception):
    pass


class AmbiguousMatch(Exception):
    def __init__(self, query, matches):
        self.query = query
        self.matches = matches
        super().__init__(f"Ambiguous style: {query}")


def load_database():
    return json.loads(DATABASE_PATH.read_text(encoding="utf-8"))


def normalize(value):
    value = unicodedata.normalize("NFKC", str(value)).casefold()
    value = value.replace("粘土", "黏土").replace("赛璐珞", "赛璐璐")
    return "".join(char for char in value if char.isalnum())


def name_aliases(style):
    aliases = {style["name"], style["en"]}
    if style["name"].endswith("风"):
        aliases.add(style["name"][:-1])
    return {normalize(alias) for alias in aliases if len(normalize(alias)) >= 2}


def id_aliases(style):
    style_id = style["id"]
    volume = int(style_id[0])
    number = int(style_id[1:])
    values = {
        style_id,
        f"style-{style_id}",
        f"#{style_id}",
        f"VOL. {volume:02d} / {number:02d}",
        f"V{volume}-{number:02d}",
    }
    return {normalize(value) for value in values}


def find_matches(styles, query):
    """Return (match_kind, [(style, score), ...]) without choosing between ties."""
    normalized_query = normalize(query)
    if not normalized_query:
        return "none", []

    exact = []
    for style in styles:
        if normalized_query in id_aliases(style) or normalized_query in name_aliases(style):
            exact.append((style, 3000))
    if exact:
        return "exact", sorted(exact, key=lambda item: item[0]["id"])

    named = []
    for style in styles:
        scores = [
            1000 + len(alias)
            for alias in name_aliases(style)
            if alias in normalized_query or normalized_query in alias
        ]
        if scores:
            named.append((style, max(scores)))
    if named:
        return "name", sorted(named, key=lambda item: (-item[1], item[0]["id"]))

    metadata = []
    for style in styles:
        score = 0
        for key in style["keys"]:
            normalized_key = normalize(key)
            if normalized_query == normalized_key:
                score = max(score, 90)
            elif normalized_key in normalized_query or normalized_query in normalized_key:
                score = max(score, 70)
        if normalized_query in normalize(style["category"]):
            score = max(score, 40)
        if normalized_query in normalize(style["caption"]):
            score = max(score, 30)
        if normalized_query in normalize(style["note"]):
            score = max(score, 20)
        if score:
            metadata.append((style, score))
    if metadata:
        return "metadata", sorted(metadata, key=lambda item: (-item[1], item[0]["id"]))
    return "none", []


def resolve_style(styles, query):
    kind, matches = find_matches(styles, query)
    if not matches:
        raise NoMatch(query)
    if kind in {"exact", "name"}:
        if len(matches) == 1:
            return matches[0][0]
        raise AmbiguousMatch(query, matches)
    best_score = matches[0][1]
    second_score = matches[1][1] if len(matches) > 1 else -1
    if best_score >= 70 and best_score > second_score:
        return matches[0][0]
    raise AmbiguousMatch(query, matches)


def summary(style, score=None):
    result = {
        "id": style["id"],
        "name": style["name"],
        "en": style["en"],
        "category": style["category"],
        "keys": style["keys"],
    }
    if score is not None:
        result["score"] = score
    return result


def render_markdown(style):
    style_id = style["id"]
    volume = int(style_id[0])
    number = int(style_id[1:])
    lines = [
        f"# {style['name']} · {style['en']}",
        f"编号：VOL. {volume:02d} / {number:02d}（{style_id}）  ",
        f"分类：{style['category']}  ",
        f"关键词：{' · '.join(style['keys'])}  ",
        f"示例：{style['caption']}  ",
        f"色板：{' · '.join(style['colors'])}",
        "## 美术拆解",
        style["note"],
        "## 通用风格提示词",
        style["style"],
        "## 画面复现提示词",
    ]
    for index, scene in enumerate(style["scenes"]):
        lines.extend([f"### 参考图 {index + 1}", scene])
    lines.extend([
        "## 动态建议" if volume == 1 else "## 视频动态提示词",
        style["video"] or "原库未提供动态提示词。",
        "## 负面提示词",
        style["negative"] or "原库未提供负面提示词。",
        "## 原始参考图（可选）",
    ])
    for index, image in enumerate(style["images"]):
        lines.append(f"- [参考图 {index + 1}]({urljoin(SITE_URL, image['src'])})")
    lines.extend([
        "来源：[Frame Atlas / 画风志](https://github.com/lhlgithub/frame-atlas)，策划与整理：Hailey。",
    ])
    return "\n\n".join(lines) + "\n"


def print_error(error, query, output_format):
    if isinstance(error, AmbiguousMatch):
        candidates = [summary(style, score) for style, score in error.matches]
        status = "ambiguous"
        message = "匹配到多个画风，请指定名称或编号"
        code = 3
    else:
        candidates = []
        status = "not_found"
        message = "没有找到匹配的画风，请使用 list 浏览或提供更准确名称"
        code = 2
    if output_format == "json":
        print(json.dumps({
            "status": status,
            "query": query,
            "message": message,
            "candidates": candidates,
        }, ensure_ascii=False, indent=2))
    else:
        print(message, file=sys.stderr)
        for candidate in candidates:
            print(f"- {candidate['id']} {candidate['name']} · {candidate['en']}", file=sys.stderr)
    return code


def main(argv=None):
    parser = argparse.ArgumentParser(description="检索 Frame Atlas / 画风志完整提示词")
    subparsers = parser.add_subparsers(dest="command", required=True)

    get_parser = subparsers.add_parser("get", help="获取唯一匹配画风的完整提示词")
    get_parser.add_argument("query", help="画风名称、英文名、编号或包含画风名的完整请求")
    get_parser.add_argument("--format", choices=["markdown", "json"], default="markdown")

    search_parser = subparsers.add_parser("search", help="按名称、关键词、分类或美术拆解搜索")
    search_parser.add_argument("query")
    search_parser.add_argument("--format", choices=["markdown", "json"], default="markdown")

    list_parser = subparsers.add_parser("list", help="列出全部画风")
    list_parser.add_argument("--format", choices=["markdown", "json"], default="markdown")

    stats_parser = subparsers.add_parser("stats", help="显示数据来源与数量口径")
    stats_parser.add_argument("--format", choices=["markdown", "json"], default="markdown")

    args = parser.parse_args(argv)
    database = load_database()
    styles = database["styles"]

    if args.command == "get":
        try:
            style = resolve_style(styles, args.query)
        except (NoMatch, AmbiguousMatch) as error:
            return print_error(error, args.query, args.format)
        if args.format == "json":
            print(json.dumps(style, ensure_ascii=False, indent=2))
        else:
            print(render_markdown(style), end="")
        return 0

    if args.command == "search":
        _, matches = find_matches(styles, args.query)
        if args.format == "json":
            print(json.dumps({
                "status": "ok" if matches else "not_found",
                "query": args.query,
                "candidates": [summary(style, score) for style, score in matches],
            }, ensure_ascii=False, indent=2))
        elif matches:
            for style, _ in matches:
                print(f"{style['id']}\t{style['name']}\t{style['en']}\t{style['category']}")
        else:
            print("没有找到匹配的画风。", file=sys.stderr)
            return 2
        return 0

    if args.command == "list":
        if args.format == "json":
            print(json.dumps([summary(style) for style in styles], ensure_ascii=False, indent=2))
        else:
            for style in styles:
                print(f"{style['id']}\t{style['name']}\t{style['en']}\t{style['category']}")
        return 0

    if args.command == "stats":
        if args.format == "json":
            print(json.dumps({
                "source": database["source"],
                "license": database["license"],
                "counts": database["counts"],
            }, ensure_ascii=False, indent=2))
        else:
            counts = database["counts"]
            print(f"画风：{counts['styles']}")
            print(f"参考图：{counts['reference_images']}（未随技能打包图片二进制）")
            print(f"提示词：{counts['prompt_groups']}（32 通用 + 33 复现 + 19 视频动态 + 19 负面）")
            print(f"动态建议：{counts['motion_suggestions']}（第一辑）")
            print(f"来源：{database['source']['repository']}")
            print(f"源提交：{database['source']['commit']}")
            print(f"许可证：{database['license']['status']}")
        return 0

    return 1


if __name__ == "__main__":
    sys.exit(main())

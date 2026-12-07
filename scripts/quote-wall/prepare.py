#!/usr/bin/env python3
"""Prepare article scores and quote candidates for the shenblog quote wall."""

import argparse
import json
import subprocess
import sys
from pathlib import Path

from article_quality import article_catalog, validate_review
from serve import DRAFT, QUALITY_DATA, ROOT, published_pages, read_sources, validate_candidates, write_data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--hugo", default="hugo")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("catalog", help="List the current articles and scoring revision.")
    for command in ("save-scores", "save-candidates"):
        save = commands.add_parser(command, help="Validate and save JSON.")
        save.add_argument("input", help="Path to a JSON file, or - for stdin.")
    args = parser.parse_args()

    try:
        if args.command in {"catalog", "save-scores"}:
            articles, revision = article_catalog(published_pages(args.hugo))
        if args.command == "catalog":
            entries = [
                {"source": source, "title": page["title"], "section": page["section"]}
                for source, page in sorted(articles.items())
            ]
            print(json.dumps({"revision": revision, "entries": entries}, ensure_ascii=False, indent=2))
            return
        raw = sys.stdin.read() if args.input == "-" else Path(args.input).read_text(encoding="utf-8")
        payload = json.loads(raw)
        if args.command == "save-scores":
            if not isinstance(payload, dict):
                raise ValueError("评分结果必须是包含 revision 和 entries 的 JSON 对象。")
            review = validate_review(payload, articles, revision)
            write_data(QUALITY_DATA, review)
            scored = [entry["total"] for entry in review["entries"] if entry["total"] is not None]
            average = f"，平均分 {sum(scored) / len(scored):.1f}" if scored else ""
            print(f"已保存 {len(scored)} 篇文章的评分{average}到 {QUALITY_DATA.relative_to(ROOT)}。")
        else:
            candidates = validate_candidates(payload, read_sources(args.hugo))
            entries = [
                {key: candidate[key] for key in ("text", "kind", "source")}
                for candidate in candidates
            ]
            write_data(DRAFT, entries)
            print(f"已保存 {len(entries)} 条候选到 {DRAFT.relative_to(ROOT)}。")
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()

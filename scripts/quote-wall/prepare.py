#!/usr/bin/env python3
"""Prepare article scores and quote candidates for the shenblog quote wall."""

import argparse
import http.client
import json
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

from article_quality import article_catalog, reusable_reviews, validate_review
from serve import (
    DATA, DRAFT, EDITOR, QUALITY_DATA, ROOT, match_candidates,
    published_pages, quote_sources, read_json, validate_candidates, write_data,
)


def quote_plan(sources, reviews, baseline):
    dated = sorted((page["date"] for page in sources.values() if page["date"]), reverse=True)
    recency = {}
    for rank, date in enumerate(dated):
        recency.setdefault(date, 100 * (1 - rank / max(len(dated) - 1, 1)))

    articles = {}
    for source, page in sources.items():
        score = reviews.get(source, {}).get("total")
        date = page["date"]
        priority = 0.7 * (50 if score is None else score) + 0.3 * recency.get(date, 0)
        articles[source] = {
            "source": source, "title": page["title"], "date": date,
            "score": score, "priority": round(priority, 4),
        }

    accepted, dropped = match_candidates(baseline, sources)
    lowest_first = sorted(accepted, key=lambda quote: articles[quote["source"]]["priority"])
    limit = min(16, (len(accepted) + 4) // 5)
    replaceable = {quote["id"] for quote in lowest_first[:limit]}
    return {
        "vacancies": 80 - len(accepted),
        "dropped": dropped,
        "retained": [quote_summary(quote) for quote in accepted if quote["id"] not in replaceable],
        "replaceable": [quote_summary(quote) for quote in lowest_first[:limit]],
        "articles": sorted(articles.values(), key=lambda article: (-article["priority"], article["source"])),
    }


def quote_summary(candidate):
    return {key: candidate[key] for key in ("text", "kind", "source")}


def preview_state(port):
    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    try:
        connection.request("GET", "/api/state?trial=1")
        response = connection.getresponse()
        if response.status == 404:
            raise ValueError(f"端口 {port} 未提供当前版本的试排服务。请重启试排服务后重试。")
        if response.status != 200:
            raise ValueError(f"端口 {port} 上的试排服务返回 HTTP {response.status}。")
        state = json.load(response)
        if not isinstance(state, dict) or "saved" not in state or "candidates" not in state:
            raise ValueError(f"端口 {port} 未提供当前版本的试排服务。请重启试排服务后重试。")
        return state
    finally:
        connection.close()


def open_preview(hugo, port):
    if not 1 <= port <= 65535:
        raise ValueError("试排端口必须介于 1 和 65535 之间。")
    try:
        state = preview_state(port)
    except ConnectionRefusedError:
        server = subprocess.Popen(
            [sys.executable, str(EDITOR / "serve.py"), "--hugo", hugo, "--port", str(port)],
            cwd=ROOT, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            start_new_session=True,
        )
        try:
            for _ in range(50):
                try:
                    state = preview_state(port)
                    break
                except ConnectionRefusedError:
                    if server.poll() is not None:
                        raise ValueError(f"试排服务启动失败（端口 {port}）。")
                    time.sleep(0.1)
            else:
                raise ValueError(f"试排服务启动超时（端口 {port}）。")
        except (ValueError, OSError, http.client.HTTPException):
            if server.poll() is None:
                server.terminate()
                server.wait()
            raise

    if state.get("candidateError"):
        raise ValueError(state["candidateError"])
    if not state["candidates"]:
        raise ValueError("没有可试排的候选。请先保存选句。")
    url = f"http://127.0.0.1:{port}/?trial=1"
    if not webbrowser.open(url):
        raise ValueError(f"试排服务已就绪，请手动打开 {url}")
    print(f"已打开 {url}，可试排并选用 Seed。")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--hugo", default="hugo")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("catalog", help="List new and changed articles that need scoring.")
    commands.add_parser("quote-plan", help="Plan which confirmed quotes to keep or rotate.")
    preview = commands.add_parser("open-preview", help="Start or reuse the local editor and open it in a browser.")
    preview.add_argument("--port", type=int, default=1314)
    for command in ("save-scores", "save-candidates"):
        save = commands.add_parser(command, help="Validate and save JSON.")
        save.add_argument("input", help="Path to a JSON file, or - for stdin.")
    args = parser.parse_args()

    try:
        if args.command == "open-preview":
            open_preview(args.hugo, args.port)
            return

        pages = list(published_pages(args.hugo))
        if args.command in {"catalog", "save-scores", "quote-plan"}:
            articles, revision = article_catalog(pages)
            saved_reviews = read_json(QUALITY_DATA)
        if args.command == "catalog":
            reusable = reusable_reviews(saved_reviews, articles, revision)
            entries = [
                {"source": source, "title": page["title"], "section": page["section"]}
                for source, page in sorted(articles.items())
                if source not in reusable
            ]
            catalog = {"revision": revision, "reused": len(reusable), "entries": entries}
            print(json.dumps(catalog, ensure_ascii=False, indent=2))
            return
        if args.command == "quote-plan":
            saved_wall = read_json(DATA)
            baseline = saved_wall["candidates"] if saved_wall else (read_json(DRAFT) or [])
            reviews = reusable_reviews(saved_reviews, articles, revision)
            plan = quote_plan(quote_sources(pages), reviews, baseline)
            print(json.dumps(plan, ensure_ascii=False, indent=2))
            return
        raw = sys.stdin.read() if args.input == "-" else Path(args.input).read_text(encoding="utf-8")
        payload = json.loads(raw)
        if args.command == "save-scores":
            if not isinstance(payload, dict):
                raise ValueError("评分结果必须是包含 revision 和 entries 的 JSON 对象。")
            review = validate_review(payload, articles, revision, saved_reviews)
            if review != saved_reviews:
                write_data(QUALITY_DATA, review)
            scored = [entry["total"] for entry in review["entries"] if entry["total"] is not None]
            average = f"，平均分 {sum(scored) / len(scored):.1f}" if scored else ""
            print(f"已保存 {len(scored)} 篇文章的评分{average}到 {QUALITY_DATA.relative_to(ROOT)}。")
        else:
            candidates = validate_candidates(payload, quote_sources(pages))
            entries = [quote_summary(candidate) for candidate in candidates]
            write_data(DRAFT, entries)
            print(f"已保存 {len(entries)} 条候选到 {DRAFT.relative_to(ROOT)}。")
    except (ValueError, OSError, subprocess.CalledProcessError, http.client.HTTPException) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()

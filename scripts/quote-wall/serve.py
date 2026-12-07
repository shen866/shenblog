#!/usr/bin/env python3
"""Local-only word wall editor. Run from any directory with Hugo on PATH."""

import argparse
import csv
import hashlib
import html
import json
import os
import re
import subprocess
import tempfile
import unicodedata
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
EDITOR = Path(__file__).resolve().parent
DATA = ROOT / "data/quoteWall.json"
QUALITY_DATA = ROOT / "data/articleQuality.json"
DRAFT = ROOT / "data/quoteWallCandidates.json"
FILES = {
    "/": (EDITOR / "index.html", "text/html; charset=utf-8"),
    "/editor.js": (EDITOR / "editor.js", "text/javascript; charset=utf-8"),
    "/layout.js": (EDITOR / "layout.js", "text/javascript; charset=utf-8"),
    "/wall.css": (ROOT / "assets/css/quote-wall.css", "text/css; charset=utf-8"),
}
KINDS = {"term", "question", "conclusion", "formula", "principle"}
SIZES = {"mobile": (360, 320), "tablet": (760, 350), "desktop": (1320, 420)}
VERSION = 1
LATIN = re.compile(r"[A-Za-z\u00c0-\u024f\u1e00-\u1eff]")
MAX_BODY = 1_000_000


def normalize(value):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", html.unescape(value)))


def published_pages(hugo):
    result = subprocess.run(
        [hugo, "list", "published", "--noBuildLock"], cwd=ROOT,
        capture_output=True, text=True, check=True,
    )
    for row in csv.DictReader(result.stdout.splitlines(keepends=True)):
        path = row["path"]
        if row["section"] not in {"blog", "notes"} or not path.endswith(".md"):
            continue
        source = (ROOT / path).resolve()
        if not source.is_relative_to(ROOT / "content"):
            continue
        yield row, source.read_text(encoding="utf-8")


def quote_sources(pages):
    sources = {}
    for row, raw in pages:
        path = row["path"]
        front = re.match(r"^---\r?\n(.*?)\r?\n---\s*\n", raw, flags=re.S)
        metadata = front[1] if front else ""
        body = raw[front.end():] if front else raw
        description = re.search(r"^description:\s*(.+)$", metadata, re.M)
        date = re.search(r"^date:\s*['\"]?(\d{4}-\d{2}-\d{2})", metadata, re.M)
        # Keep raw Markdown available for formulas and strip inline markup for prose.
        plain = re.sub(r"!?\[([^\]]+)\]\([^\n)]+\)", r"\1", body)
        plain = re.sub(r"</?[a-zA-Z][^>\n]*>", "", plain)
        plain = re.sub(r"\*\*|__|\x60", "", plain)
        # Include heading/title text while keeping it separate from the article body.
        sources[path] = {
            "source": path, "title": row["title"],
            "url": urlsplit(row["permalink"]).path,
            "date": date[1] if date else "",
            "description": description[1].strip().strip("\"'") if description else "",
            "search": (normalize(body), normalize(plain), normalize(row["title"])),
        }
    return sources


def validate_candidates(entries, sources):
    if not isinstance(entries, list) or not 1 <= len(entries) <= 80:
        raise ValueError("请输入 1 至 80 条候选。")
    accepted, errors = match_candidates(entries, sources)
    if errors:
        raise ValueError("\n".join(errors))
    return accepted


def match_candidates(entries, sources):
    errors = []
    accepted = []
    seen = set()
    counts = Counter()
    for index, item in enumerate(entries, 1):
        text = item.get("text", "").strip() if isinstance(item, dict) and isinstance(item.get("text"), str) else ""
        kind = item.get("kind") if isinstance(item, dict) else None
        source = item.get("source", "") if isinstance(item, dict) else ""
        if not normalize(text) or len(text) > 140 or not isinstance(kind, str) or kind not in KINDS or not isinstance(source, str):
            errors.append(f"第 {index} 条摘录、类别或来源格式不正确。")
            continue
        needle = normalize(text)
        page = sources.get(source)
        if page is None or not any(needle in version for version in page["search"]):
            errors.append(f"第 {index} 条与来源不匹配：{text}（{source}）")
            continue
        if needle in seen:
            errors.append(f"第 {index} 条摘录重复：{text}")
            continue
        if counts[source] >= 2:
            errors.append(f"第 {index} 条来源已达到每篇两条上限：{source}")
            continue
        seen.add(needle)
        counts[source] += 1
        identifier = hashlib.sha256((source + "\n" + needle).encode()).hexdigest()[:16]
        selected = {key: value for key, value in page.items() if key != "search"}
        accepted.append({**selected, "id": identifier, "text": text, "kind": kind})
    accepted.sort(key=lambda item: (item["source"], item["id"]))
    accepted.sort(key=lambda item: item["date"], reverse=True)
    rank = 0
    for index, item in enumerate(accepted):
        if index and item["date"] != accepted[index - 1]["date"]:
            rank = index
        item["weight"] = round(2 - rank / max(len(accepted) - 1, 1), 6)
    return accepted, errors


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None


def preview_candidates(hugo, saved):
    entries = read_json(DRAFT)
    if entries is None and saved:
        entries = saved["candidates"]
    return [] if entries is None else validate_candidates(entries, quote_sources(published_pages(hugo)))


def validate_layout(payload, candidates):
    seed = payload.get("seed")
    layouts = payload.get("layouts")
    if payload.get("version") != VERSION or type(seed) is not int or not 0 <= seed <= 0xFFFFFFFF:
        raise ValueError("seed 或布局版本无效。")
    if not isinstance(layouts, dict) or set(layouts) != set(SIZES):
        raise ValueError("需要保存手机、平板和桌面三份排版。")
    lookup = {entry["id"]: entry for entry in candidates}
    for size, (width, height) in SIZES.items():
        layout = layouts[size]
        if not isinstance(layout, dict) or (layout.get("width"), layout.get("height")) != (width, height):
            raise ValueError("排版画布尺寸无效。")
        placements = layout.get("placements")
        if not isinstance(placements, list) or not 1 <= len(placements) <= len(lookup):
            raise ValueError("排版需要包含至少一个可用摘录。")
        boxes = []
        used = set()
        for entry in placements:
            if not isinstance(entry, dict) or not isinstance(entry.get("id"), str) or entry["id"] not in lookup or entry["id"] in used:
                raise ValueError("排版包含未知或重复的候选。")
            values = [entry.get(key) for key in ("x", "y", "width", "height", "size", "weight")]
            if not all(type(value) is int for value in values):
                raise ValueError("排版坐标或字号无效。")
            x, y, w, h, font, weight = values
            direction = entry.get("direction")
            candidate = lookup[entry["id"]]
            if (
                not (0 <= x < x + w <= width and 0 <= y < y + h <= height and 12 <= font <= 52)
                or weight not in (600, 750)
                or direction not in ("horizontal", "upright", "rotated")
                or (candidate["kind"] == "formula" and direction != "horizontal")
                or (direction == "upright" and LATIN.search(candidate["text"]))
            ):
                raise ValueError("排版包含越界元素或不允许的文字方向。")
            if any(x < right and x + w > left and y < bottom and y + h > top for left, top, right, bottom in boxes):
                raise ValueError("排版包含重叠元素。")
            used.add(entry["id"])
            boxes.append((x, y, x + w, y + h))
    return {"version": VERSION, "seed": seed, "candidates": candidates, "layouts": layouts}


def write_data(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        mode="w", encoding="utf-8", dir=path.parent, prefix=f".{path.stem}-", delete=False,
    ) as file:
        try:
            json.dump(data, file, ensure_ascii=False, indent=2, allow_nan=False)
            file.write("\n")
            file.close()
            os.replace(file.name, path)
        finally:
            Path(file.name).unlink(missing_ok=True)


class Handler(BaseHTTPRequestHandler):
    def report_error(self, error):
        if isinstance(error, subprocess.CalledProcessError):
            return self.json_reply(500, {"error": "Hugo 无法读取站点内容。 " + error.stderr.strip()})
        return self.json_reply(400 if isinstance(error, ValueError) else 500, {"error": str(error)})

    def reply(self, status, content, content_type):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(content)

    def json_reply(self, status, data):
        self.reply(status, json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def allowed_host(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def do_GET(self):
        if not self.allowed_host():
            return self.json_reply(403, {"error": "请通过 127.0.0.1 访问。"})
        route = urlsplit(self.path).path
        if route in FILES:
            path, content_type = FILES[route]
            return self.reply(200, path.read_bytes(), content_type)
        if route == "/api/state":
            try:
                saved = read_json(DATA)
            except (ValueError, OSError, subprocess.CalledProcessError) as error:
                return self.report_error(error)
            try:
                candidates = preview_candidates(self.server.hugo, saved)
            except ValueError as error:
                return self.json_reply(200, {"saved": saved, "candidates": [], "candidateError": str(error)})
            except (OSError, subprocess.CalledProcessError) as error:
                return self.report_error(error)
            return self.json_reply(200, {"saved": saved, "candidates": candidates})
        self.json_reply(404, {"error": "页面不存在。"})

    def do_POST(self):
        if not self.allowed_host() or self.headers.get("Origin") != f"http://127.0.0.1:{self.server.server_port}":
            return self.json_reply(403, {"error": "请求需要来自本地编辑页。"})
        if self.path != "/api/save":
            return self.json_reply(404, {"error": "页面不存在。"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if self.headers.get_content_type() != "application/json" or not 0 < length <= MAX_BODY:
                raise ValueError("请求格式或大小不正确。")
            payload = json.loads(self.rfile.read(length))
            if not isinstance(payload, dict):
                raise ValueError("请求格式不正确。")
            candidates = preview_candidates(self.server.hugo, read_json(DATA))
            if payload.get("candidates") != candidates:
                raise ValueError("候选有变动，请刷新页面并重新试排。")
            data = validate_layout(payload, candidates)
            write_data(DATA, data)
            self.json_reply(200, {"path": str(DATA.relative_to(ROOT)), "seed": data["seed"]})
        except (ValueError, OSError, subprocess.CalledProcessError) as error:
            self.report_error(error)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=1314)
    parser.add_argument("--hugo", default="hugo")
    arguments = parser.parse_args()
    server = ThreadingHTTPServer(("127.0.0.1", arguments.port), Handler)
    server.hugo = arguments.hugo
    print(f"文字墙编辑器：http://127.0.0.1:{server.server_port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

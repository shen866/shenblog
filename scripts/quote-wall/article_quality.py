"""Cache and validate article quality reviews for published content."""

import hashlib
import json
from urllib.parse import urlsplit

DIMENSIONS = {"accuracy": 40, "completeness": 20, "clarity": 20, "practicality": 20}
NAVIGATION = {"content/blog/_index.md", "content/notes/_index.md"}


def article_catalog(pages):
    articles = {}
    for row, raw in pages:
        source = row["path"]
        if source in NAVIGATION:
            continue
        articles[source] = {
            "title": row["title"], "url": urlsplit(row["permalink"]).path,
            "section": row["kind"] == "section",
            "digest": hashlib.sha256(raw.encode()).hexdigest(),
        }
    revision = hashlib.sha256(json.dumps(articles, sort_keys=True).encode()).hexdigest()
    return articles, revision


def reusable_reviews(saved, articles, revision):
    if not saved:
        return {}
    return {
        source: entry for entry in saved["entries"]
        if (source := entry["source"]) in articles
        and (entry["scores"] is not None or articles[source]["section"])
        and (entry.get("digest") == articles[source]["digest"]
             or ("digest" not in entry and saved["revision"] == revision))
    }


def validate_review(payload, articles, revision, previous=None):
    if payload.get("revision") != revision:
        raise ValueError("评分批次与当前文章不一致。请重新获取清单并复审变动内容。")
    entries = payload.get("entries")
    if not isinstance(entries, list):
        raise ValueError("评分结果必须包含 entries 数组。")
    reusable = reusable_reviews(previous, articles, revision)
    reviews = {}
    for index, entry in enumerate([*reusable.values(), *entries], 1):
        source = entry.get("source") if isinstance(entry, dict) else None
        if not isinstance(source, str) or source not in articles:
            raise ValueError(f"第 {index} 条的文章路径不在评审清单中。")
        if source in reviews:
            raise ValueError(f"文章重复：{source}")
        comment = entry.get("comment")
        if not isinstance(comment, str) or not comment.strip():
            raise ValueError(f"请填写评语：{source}")
        page = articles[source]
        scores = entry.get("scores")
        if "scores" in entry and scores is None and page["section"]:
            total = None
        elif isinstance(scores, dict) and set(scores) == set(DIMENSIONS) and all(
            type(scores[key]) is int and 0 <= scores[key] <= maximum
            for key, maximum in DIMENSIONS.items()
        ):
            scores = {key: scores[key] for key in DIMENSIONS}
            total = sum(scores.values())
        else:
            raise ValueError(f"分项无效（准确性 0–40，其余各 0–20，均为整数）：{source}")
        reviews[source] = {
            "source": source, "title": page["title"], "url": page["url"],
            "digest": page["digest"], "scores": scores, "total": total, "comment": comment.strip(),
        }
    missing = sorted(articles.keys() - reviews.keys())
    if missing:
        raise ValueError("缺少以下文章的评审：" + "、".join(missing))
    return {"revision": revision, "entries": [reviews[source] for source in sorted(reviews)]}

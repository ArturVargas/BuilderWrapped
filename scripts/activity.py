#!/usr/bin/env python3
"""Collect personal commit counts locally. Configuration and output are private."""
import argparse
import json
import re
import subprocess
from collections import Counter
from datetime import date, datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

def git(root, *args):
    return subprocess.run(
        ["git", "--no-optional-locks", "-C", str(root), *args],
        check=True, capture_output=True, text=True, errors="replace"
    ).stdout

def collect(source):
    cfg = json.loads(source.read_text(encoding="utf-8"))
    start, end = (date.fromisoformat(cfg[k]) for k in ("start", "end"))
    if end < start or start.year != end.year:
        raise ValueError("Use an inclusive interval within one year.")
    tz = timezone.utc if cfg["timezone"] == "UTC" else ZoneInfo(cfg["timezone"])
    def identities(group):
        return {s.strip().casefold() for s in group if s.strip()}
    allowed = identities(cfg["author_emails"])
    excluded = identities(cfg.get("exclude_emails", []))
    if not allowed or not allowed.isdisjoint(excluded):
        raise ValueError("Confirm a nonempty set of your own author email addresses.")
    result = {"start":str(start), "end":str(end), "timezone":cfg["timezone"], "projects":[]}
    overall = Counter()
    seen, labels = set(), set()
    for item in cfg["projects"]:
        label = item["name"].strip()
        if not label or label.casefold() in labels or not item["repositories"]:
            raise ValueError("Use distinct project labels with at least one repository.")
        labels.add(label.casefold())
        local, shared, shallow = set(), set(), False
        counts = Counter()
        for repo in item["repositories"]:
            base = (source.parent / Path(repo).expanduser()).resolve(strict=True)
            shallow |= git(base,"rev-parse","--is-shallow-repository").strip()=="true"
            if not git(base, "rev-list", "--all", "--max-count=1").strip():
                continue
            log = git(base, "log", "--branches", "--remotes", "HEAD", "--no-show-signature",
                      "--no-decorate", "--no-notes", "--no-color", "--format=%H%x09%at%x09%ae")
            for line in log.splitlines():
                sha, timestamp, email = line.split("\t", 2)
                if not re.fullmatch("[0-9a-f]{40,64}",sha):
                    raise ValueError("Invalid Git record")
                if sha in local or email.strip().casefold() not in allowed:
                    continue
                day = datetime.fromtimestamp(int(timestamp),tz).date()
                if start <= day <= end:
                    local.add(sha)
                    if sha in seen:
                        shared.add(sha)
                        continue
                    seen.add(sha)
                    counts[str(day)] += 1
        overall.update(counts)
        result["projects"].append({"name":label, "commits":sum(counts.values()),
            "days":len(counts), "shared_already_counted":len(shared),
            "shallow_history":shallow, "by_day":dict(sorted(counts.items()))})
    monthly = Counter()
    for day, n in overall.items():
        monthly[int(day[5:7])] += n
    result.update(commits=len(seen), days=len(overall),
                  months=[monthly[i] if start.month <= i <= end.month else None for i in range(1,13)])
    assert sum(n or 0 for n in result["months"]) == result["commits"]
    return result

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("config", type=Path)
    ap.add_argument("output", type=Path)
    args = ap.parse_args()
    data = collect(args.config)
    with args.output.open("x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

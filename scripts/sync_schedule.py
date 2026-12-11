#!/usr/bin/env python3
"""Sync the public schedule and Spring 2027 records.

Calendar feeds are read only from these environment variables:

  GC_ICS_10U
  GC_ICS_11U
  GC_ICS_12U

Each value is a private GameChanger ICS URL (webcal:// or https://).
This script never prints those URLs and never writes them into
data/schedule.json. An empty or missing variable leaves that team's
existing events in place.

Spring 2027 win-loss-tie records are read from GameChanger's public
team endpoint (no token). Player lists are not read. Rosters on the
site stay hand-edited, including the 12U list of 12 players.
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUT_PATH = ROOT / "data" / "schedule.json"
PACIFIC = ZoneInfo("America/Los_Angeles")
TEAMS = ("10U", "11U", "12U")
USER_AGENT = "TritonBaseballClubScheduleSync/1.0"

# Public team ids from the public GameChanger team pages. Not secrets.
PUBLIC_TEAM_IDS = {
    "10U": "uvC3nRvYYjIw",
    "11U": "x7DQZOSH285A",
    "12U": "5oCXNzOIkIDI",
}
GAMECHANGER_LINKS = {
    team: f"https://web.gc.com/teams/{team_id}/live"
    for team, team_id in PUBLIC_TEAM_IDS.items()
}
TEAM_NAMES = {
    "10U": "10U Tritons",
    "11U": "11U Tritons",
    "12U": "12U Tritons",
}
SECRET_ENV = {
    "10U": "GC_ICS_10U",
    "11U": "GC_ICS_11U",
    "12U": "GC_ICS_12U",
}
FIELD_RE = re.compile(r"field\s*#\s*(\d+)", re.IGNORECASE)
FEE_RE = re.compile(r"(\$|\bfee\b|\bcost\b|\bprice\b)", re.IGNORECASE)
MATCHUP_RE = re.compile(r"(?:^|\s)(?:@|vs\.?|versus)(?:\s|$)", re.IGNORECASE)
TOURNAMENT_RE = re.compile(
    r"\b(tournaments?|classics?|bash|showcase|invitational|jamboree)\b",
    re.IGNORECASE,
)


def classify_kind(title: str, detail: str, all_day: bool, start: str, end: str) -> str:
    """Label a feed item as a weekend block, a timed game, or another event.

    Coaches often post an all-day tournament before opponents and times exist.
    A timed title with @ or vs is a game even when it falls on that weekend.
    """
    text = f"{title} {detail}"
    matchup = bool(MATCHUP_RE.search(title or ""))
    tournament_word = bool(TOURNAMENT_RE.search(text))
    multi_day = bool(start and end and start[:10] != end[:10])
    if matchup and not all_day:
        return "game"
    if all_day or multi_day or (tournament_word and not matchup):
        return "tournament"
    if matchup:
        return "game"
    return "event"


def load_existing() -> dict:
    if not OUT_PATH.exists():
        return {}
    try:
        data = json.loads(OUT_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"Could not read existing schedule ({type(exc).__name__}).", file=sys.stderr)
        return {}
    return data if isinstance(data, dict) else {}


def existing_events(doc: dict, team: str) -> list:
    events = doc.get("events")
    if not isinstance(events, list):
        return []
    kept = []
    for event in events:
        if isinstance(event, dict) and event.get("team") == team:
            kept.append(event)
    return kept


def existing_record(doc: dict, team: str) -> dict:
    teams = doc.get("teams") if isinstance(doc.get("teams"), dict) else {}
    team_doc = teams.get(team) if isinstance(teams.get(team), dict) else {}
    record = team_doc.get("record") if isinstance(team_doc.get("record"), dict) else {}
    return {
        "win": _nonneg_int(record.get("win")),
        "loss": _nonneg_int(record.get("loss")),
        "tie": _nonneg_int(record.get("tie")),
    }


def _nonneg_int(value) -> int:
    try:
        number = int(value)
    except (TypeError, ValueError):
        return 0
    return number if number >= 0 else 0


def normalize_feed_url(raw: str) -> str:
    text = (raw or "").strip()
    if not text:
        return ""
    lowered = text.lower()
    if lowered.startswith("webcal://"):
        text = "https://" + text[len("webcal://") :]
    elif lowered.startswith("webcals://"):
        text = "https://" + text[len("webcals://") :]
    parsed = urllib.request.Request(text).full_url
    scheme, _, rest = parsed.partition("://")
    if scheme.lower() != "https" or not rest or rest.startswith("/"):
        return ""
    return text


def fetch_bytes(url: str, timeout: int = 30) -> bytes:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "*/*"},
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read(2_000_000)


def fetch_record(team: str) -> dict | None:
    team_id = PUBLIC_TEAM_IDS[team]
    url = f"https://api.team-manager.gc.com/public/teams/{team_id}"
    try:
        payload = json.loads(fetch_bytes(url, timeout=20).decode("utf-8"))
    except Exception as exc:
        code = getattr(exc, "code", None)
        detail = f" HTTP {code}" if code else ""
        print(
            f"{team}: public record unavailable ({type(exc).__name__}{detail}); keeping the previous record.",
            file=sys.stderr,
        )
        return None
    if not isinstance(payload, dict):
        print(f"{team}: public record response was not an object; keeping the previous record.", file=sys.stderr)
        return None
    # Intentionally ignore player_count and any roster fields.
    season = payload.get("team_season")
    if not isinstance(season, dict):
        print(f"{team}: public record has no team season; keeping the previous record.", file=sys.stderr)
        return None
    if str(season.get("season", "")).lower() != "spring" or _nonneg_int(season.get("year")) != 2027:
        print(f"{team}: public record is not Spring 2027; keeping the previous record.", file=sys.stderr)
        return None
    record = season.get("record") if isinstance(season.get("record"), dict) else {}
    return {
        "win": _nonneg_int(record.get("win")),
        "loss": _nonneg_int(record.get("loss")),
        "tie": _nonneg_int(record.get("tie")),
    }


def unfold_ics(text: str) -> list[str]:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"\n[ \t]", "", text)
    return text.split("\n")


def unescape_ics(value: str) -> str:
    value = value.replace(r"\n", "\n").replace(r"\N", "\n")
    value = value.replace(r"\,", ",").replace(r"\;", ";").replace(r"\\", "\\")
    return value.strip()


def parse_property(line: str):
    if ":" not in line:
        return None
    meta, value = line.split(":", 1)
    parts = meta.split(";")
    name = parts[0].strip().upper()
    params = {}
    for part in parts[1:]:
        if "=" not in part:
            continue
        key, raw = part.split("=", 1)
        params[key.strip().upper()] = raw.strip().strip('"')
    return name, params, unescape_ics(value)


def parse_ics_datetime(value: str, params: dict):
    raw = value.strip()
    if params.get("VALUE", "").upper() == "DATE" or re.fullmatch(r"\d{8}", raw):
        return ("date", datetime.strptime(raw[:8], "%Y%m%d").date())
    match = re.fullmatch(r"(\d{8})T(\d{6})(Z?)", raw)
    if not match:
        raise ValueError("unsupported date format")
    stamp = datetime.strptime(match.group(1) + match.group(2), "%Y%m%d%H%M%S")
    if match.group(3) == "Z":
        aware = stamp.replace(tzinfo=timezone.utc)
    else:
        tz_name = params.get("TZID") or "America/Los_Angeles"
        aware = stamp.replace(tzinfo=ZoneInfo(tz_name))
    return ("datetime", aware.astimezone(PACIFIC))


def apply_duration(start, duration: str):
    text = duration.strip().upper()
    match = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", text)
    if not match or text == "P" or text == "PT":
        return start
    days = int(match.group(1) or 0)
    hours = int(match.group(2) or 0)
    minutes = int(match.group(3) or 0)
    seconds = int(match.group(4) or 0)
    return start + timedelta(days=days, hours=hours, minutes=minutes, seconds=seconds)


def clean_detail(text: str) -> str:
    if not text:
        return ""
    kept = []
    for line in text.splitlines():
        piece = line.strip()
        if not piece or FEE_RE.search(piece):
            continue
        if FIELD_RE.search(piece) and len(piece) < 24:
            continue
        kept.append(piece)
    return re.sub(r"\s{2,}", " ", " ".join(kept)).strip()


def split_place(location: str, description: str) -> tuple[str, str]:
    combined = " ".join(part for part in (location, description) if part)
    match = FIELD_RE.search(combined)
    field = f"Field #{match.group(1)}" if match else ""
    place = location or ""
    if match and location:
        place = FIELD_RE.sub("", location)
        place = re.sub(r"\s{2,}", " ", place).strip(" ,;-")
    return place, field


def parse_events(ics_text: str, team: str) -> list[dict]:
    events = []
    current = None
    for line in unfold_ics(ics_text):
        upper = line.strip().upper()
        if upper == "BEGIN:VEVENT":
            current = {}
            continue
        if upper == "END:VEVENT":
            if current:
                event = event_from_props(current, team)
                if event:
                    events.append(event)
            current = None
            continue
        if current is None or not line.strip():
            continue
        parsed = parse_property(line.strip())
        if not parsed:
            continue
        name, params, value = parsed
        current.setdefault(name, []).append((params, value))
    return events


def first_prop(props: dict, name: str):
    values = props.get(name) or []
    return values[0] if values else None


def event_from_props(props: dict, team: str) -> dict | None:
    status = first_prop(props, "STATUS")
    if status and status[1].strip().upper() == "CANCELLED":
        return None
    summary = first_prop(props, "SUMMARY")
    title = summary[1].strip() if summary else ""
    if not title:
        return None
    start_prop = first_prop(props, "DTSTART")
    if not start_prop:
        return None
    start_kind, start_value = parse_ics_datetime(start_prop[1], start_prop[0])
    end_prop = first_prop(props, "DTEND")
    duration_prop = first_prop(props, "DURATION")
    if end_prop:
        end_kind, end_value = parse_ics_datetime(end_prop[1], end_prop[0])
    elif duration_prop:
        end_value = apply_duration(start_value, duration_prop[1])
        end_kind = start_kind if start_kind == "date" else "datetime"
    else:
        end_kind, end_value = start_kind, start_value

    all_day = start_kind == "date"
    if all_day:
        end_date = end_value if end_kind == "date" else end_value.date()
        # RFC 5545: a DATE end is exclusive.
        if end_prop or duration_prop:
            end_date = end_date - timedelta(days=1)
        if end_date < start_value:
            end_date = start_value
        start_out = start_value.isoformat()
        end_out = end_date.isoformat()
    else:
        if end_kind == "date":
            end_dt = datetime.combine(end_value, datetime.min.time(), PACIFIC)
        else:
            end_dt = end_value.astimezone(PACIFIC)
        start_dt = start_value.astimezone(PACIFIC)
        start_out = start_dt.isoformat()
        end_out = end_dt.isoformat()

    location = first_prop(props, "LOCATION")
    description = first_prop(props, "DESCRIPTION")
    location_text = location[1].strip() if location else ""
    description_text = description[1] if description else ""
    place, field = split_place(location_text, description_text)
    title_out = re.sub(r"\s+", " ", title).strip()
    detail_out = clean_detail(description_text)
    return {
        "team": team,
        "title": title_out,
        "kind": classify_kind(title_out, detail_out, all_day, start_out, end_out),
        "allDay": all_day,
        "start": start_out,
        "end": end_out,
        "location": place,
        "field": field,
        "detail": detail_out,
    }


def fetch_team_events(team: str, url: str) -> list[dict] | None:
    try:
        body = fetch_bytes(url).decode("utf-8", errors="replace")
        return parse_events(body, team)
    except Exception as exc:
        code = getattr(exc, "code", None)
        detail = f" HTTP {code}" if code else ""
        print(
            f"{team}: calendar feed could not be read ({type(exc).__name__}{detail}); keeping previous events.",
            file=sys.stderr,
        )
        return None


def sort_events(events: list[dict]) -> list[dict]:
    return sorted(events, key=lambda event: (event.get("start") or "", event.get("title") or "", event.get("team") or ""))


def build_document(existing: dict, records: dict, events_by_team: dict, updated: str | None) -> dict:
    events = []
    for team in TEAMS:
        events.extend(events_by_team[team])
    document = {
        "timezone": "America/Los_Angeles",
        "updated": updated or existing.get("updated") or datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "teams": {},
        "events": sort_events(events),
    }
    for team in TEAMS:
        document["teams"][team] = {
            "name": TEAM_NAMES[team],
            "gamechanger": GAMECHANGER_LINKS[team],
            "record": records[team],
        }
    return document


def comparable(document: dict) -> str:
    payload = {
        "timezone": document.get("timezone"),
        "teams": document.get("teams"),
        "events": document.get("events"),
    }
    return json.dumps(payload, ensure_ascii=False, sort_keys=True)


def write_document(document: dict) -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
    OUT_PATH.write_text(text, encoding="utf-8")


def main() -> int:
    existing = load_existing()
    records = {}
    events_by_team = {}
    for team in TEAMS:
        fresh_record = fetch_record(team)
        records[team] = fresh_record if fresh_record is not None else existing_record(existing, team)
        raw_url = os.environ.get(SECRET_ENV[team], "")
        feed_url = normalize_feed_url(raw_url)
        if not raw_url.strip():
            print(f"{team}: {SECRET_ENV[team]} is not set; keeping previous events.")
            events_by_team[team] = existing_events(existing, team)
            continue
        if not feed_url:
            print(f"{team}: {SECRET_ENV[team]} is not an https or webcal URL; keeping previous events.", file=sys.stderr)
            events_by_team[team] = existing_events(existing, team)
            continue
        fresh_events = fetch_team_events(team, feed_url)
        events_by_team[team] = fresh_events if fresh_events is not None else existing_events(existing, team)

    updated = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    document = build_document(existing, records, events_by_team, updated)
    previous = build_document(
        existing,
        {team: existing_record(existing, team) for team in TEAMS},
        {team: existing_events(existing, team) for team in TEAMS},
        existing.get("updated"),
    )
    if comparable(document) == comparable(previous):
        print("Schedule is unchanged.")
        return 0
    document["updated"] = updated
    write_document(document)
    print(f"Wrote {OUT_PATH.relative_to(ROOT)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

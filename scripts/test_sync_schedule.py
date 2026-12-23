#!/usr/bin/env python3
"""Regression checks for GameChanger schedule reconciliation."""

from __future__ import annotations

import unittest

import sync_schedule as sync


def game_event(**overrides):
    event = {
        "team": "10U",
        "title": "Tritons 10U @ Elevate Kuhn 10U",
        "kind": "game",
        "allDay": False,
        "start": "2027-01-29T14:20:00-08:00",
        "end": "2027-01-29T15:40:00-08:00",
        "location": "701 Allen Ave\nCentralia WA",
        "field": "Field #1",
        "detail": "",
        "status": "scheduled",
        "result": None,
        "team_score": None,
        "opponent_score": None,
        "gc_game_id": "placeholder-old",
    }
    event.update(overrides)
    return event


def public_game(**overrides):
    game = {
        "id": "official-seawolves",
        "opponent_team": {"name": "West Sound Seawolves 10U-Silver-Graishe"},
        "start_ts": "2027-01-29T22:20:00.000Z",
        "end_ts": "2027-01-29T23:35:00.000Z",
        "home_away": "away",
    }
    game.update(overrides)
    return game


class ReconcileTests(unittest.TestCase):
    def test_lagging_placeholder_is_replaced_by_official_game(self):
        events = [
            {
                "team": "10U",
                "title": "Top Tier Twin Cities Classic",
                "kind": "tournament",
                "allDay": True,
                "start": "2027-01-29",
                "end": "2027-01-30",
                "location": "701 Allen Ave\nCentralia WA",
                "field": "",
                "detail": "",
            },
            game_event(),
        ]
        public = [public_game()]
        reconciled = sync.reconcile_team_events("10U", events, public)
        games = [event for event in reconciled if event.get("kind") == "game"]
        tournaments = [event for event in reconciled if event.get("kind") == "tournament"]
        self.assertEqual(len(games), 1)
        self.assertEqual(games[0]["title"], "Tritons 10U @ West Sound Seawolves 10U-Silver-Graishe")
        self.assertEqual(games[0]["gc_game_id"], "official-seawolves")
        self.assertEqual(games[0]["end"], "2027-01-29T15:35:00-08:00")
        self.assertEqual(games[0]["location"], "701 Allen Ave\nCentralia WA")
        self.assertEqual(tournaments[0]["location"], "701 Allen Ave\nCentralia WA")

    def test_placeholder_still_in_gamechanger_is_kept(self):
        events = [game_event(gc_game_id="placeholder-live")]
        public = [
            public_game(
                id="placeholder-live",
                opponent_team={"name": "Elevate Kuhn 10U"},
                end_ts="2027-01-29T23:40:00.000Z",
            )
        ]
        reconciled = sync.reconcile_team_events("10U", events, public)
        games = [event for event in reconciled if event.get("kind") == "game"]
        self.assertEqual(len(games), 1)
        self.assertEqual(games[0]["title"], "Tritons 10U @ Elevate Kuhn 10U")
        self.assertEqual(games[0]["gc_game_id"], "placeholder-live")

    def test_deleted_placeholder_is_dropped_when_public_list_omits_it(self):
        events = [
            game_event(),
            game_event(
                title="Tritons 10U @ PDX Bolts 10U",
                start="2027-01-29T15:40:00-08:00",
                end="2027-01-29T17:00:00-08:00",
                gc_game_id="pdx-old",
            ),
        ]
        public = [
            public_game(),
            public_game(
                id="pdx-official",
                opponent_team={"name": "PDX Bolts 10U"},
                start_ts="2027-01-29T23:40:00.000Z",
                end_ts="2027-01-30T00:55:00.000Z",
            ),
        ]
        reconciled = sync.reconcile_team_events("10U", events, public)
        games = sorted(
            [event for event in reconciled if event.get("kind") == "game"],
            key=lambda event: event.get("start") or "",
        )
        self.assertEqual(
            [event["title"] for event in games],
            [
                "Tritons 10U @ West Sound Seawolves 10U-Silver-Graishe",
                "Tritons 10U @ PDX Bolts 10U",
            ],
        )

    def test_missing_official_game_is_added_from_public_list(self):
        events = [
            {
                "team": "12U",
                "title": "Tritons 12U Practice",
                "kind": "event",
                "allDay": False,
                "start": "2026-12-28T18:00:00-08:00",
                "end": "2026-12-28T19:30:00-08:00",
                "location": "700 Israel Rd SW\nTumwater WA",
                "field": "",
                "detail": "",
            }
        ]
        public = [
            {
                "id": "12u-feb20",
                "opponent_team": {"name": "TW Showmen AA 12U"},
                "start_ts": "2027-02-21T05:20:00.000Z",
                "end_ts": "2027-02-21T06:35:00.000Z",
                "home_away": "away",
            }
        ]
        reconciled = sync.reconcile_team_events("12U", events, public)
        games = [event for event in reconciled if event.get("kind") == "game"]
        practices = [event for event in reconciled if event.get("kind") == "event"]
        self.assertEqual(len(practices), 1)
        self.assertEqual(len(games), 1)
        self.assertEqual(games[0]["title"], "Tritons 12U @ TW Showmen AA 12U")
        self.assertEqual(games[0]["start"], "2027-02-20T21:20:00-08:00")
        self.assertEqual(games[0]["gc_game_id"], "12u-feb20")

    def test_unavailable_public_games_do_not_wipe_existing_games(self):
        events = [game_event()]
        reconciled = sync.reconcile_team_events("10U", events, None)
        self.assertEqual(reconciled, events)

    def test_duplicate_start_keeps_official_game(self):
        events = [
            game_event(gc_game_id="placeholder-old"),
            game_event(
                title="Tritons 10U @ West Sound Seawolves 10U-Silver-Graishe",
                end="2027-01-29T15:35:00-08:00",
                gc_game_id="official-seawolves",
            ),
        ]
        public = [public_game()]
        reconciled = sync.reconcile_team_events("10U", events, public)
        games = [event for event in reconciled if event.get("kind") == "game"]
        self.assertEqual(len(games), 1)
        self.assertEqual(games[0]["gc_game_id"], "official-seawolves")

    def test_score_match_uses_game_id_then_time_not_opponent_alone(self):
        first = public_game(
            id="showmen-jan",
            opponent_team={"name": "TW Showmen AA 12U"},
            start_ts="2027-01-29T17:00:00.000Z",
            end_ts="2027-01-29T18:15:00.000Z",
            score={"team": 4, "opponent_team": {"score": 2}},
            status="final",
        )
        second = public_game(
            id="showmen-feb",
            opponent_team={"name": "TW Showmen AA 12U"},
            start_ts="2027-02-21T05:20:00.000Z",
            end_ts="2027-02-21T06:35:00.000Z",
            score={"team": 1, "opponent_team": {"score": 3}},
            status="final",
        )
        event = {
            "team": "12U",
            "title": "Tritons 12U @ TW Showmen AA 12U",
            "kind": "game",
            "start": "2027-02-20T21:20:00-08:00",
            "gc_game_id": "showmen-feb",
        }
        matched = sync.match_public_game(event, [first, second])
        self.assertEqual(matched["id"], "showmen-feb")
        applied = sync.apply_public_game(event, [first, second])
        self.assertEqual(applied["team_score"], 1)
        self.assertEqual(applied["opponent_score"], 3)
        self.assertEqual(applied["result"], "L")

        unnamed = dict(event)
        unnamed["gc_game_id"] = None
        matched_by_time = sync.match_public_game(unnamed, [first, second])
        self.assertEqual(matched_by_time["id"], "showmen-feb")


if __name__ == "__main__":
    unittest.main()

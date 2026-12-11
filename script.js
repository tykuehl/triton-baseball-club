"use strict";

/**
 * Online team store.
 * Leave this as an empty string until the store is ready.
 * When you set an http(s) URL, the shop button is shown and the
 * "Online Team Store — Opening Soon" banner is hidden.
 */
const TEAM_STORE_URL = "";

const CLUB_EMAIL = "tykuehl@gmail.com";

function ready(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!toggle || !nav) return;

  const mq = window.matchMedia("(max-width: 979px)");
  const main = document.querySelector("main");
  const footer = document.querySelector(".site-footer");
  const label = toggle.querySelector(".sr-only");
  let open = false;

  function inertOk(el, value) {
    if (el && "inert" in el) el.inert = value;
  }

  function setOpen(next) {
    open = next;
    const mobile = mq.matches;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (label) label.textContent = open ? "Close menu" : "Menu";
    document.body.classList.toggle("nav-open", open && mobile);
    inertOk(nav, mobile && !open);
    inertOk(main, mobile && open);
    inertOk(footer, mobile && open);
    if (open) {
      const first = nav.querySelector("a");
      if (first) first.focus();
    }
  }

  toggle.addEventListener("click", () => {
    const willOpen = toggle.getAttribute("aria-expanded") !== "true";
    setOpen(willOpen);
    if (!willOpen) toggle.focus();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a") && mq.matches) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      toggle.focus();
    }
  });

  function sync() {
    if (!mq.matches) {
      setOpen(false);
      inertOk(nav, false);
      inertOk(main, false);
      inertOk(footer, false);
      document.body.classList.remove("nav-open");
    } else if (!open) {
      inertOk(nav, true);
    }
  }

  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", sync);
  }
  sync();
}

function safeStoreUrl(value) {
  const raw = (value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw, window.location.href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch (error) {
    return "";
  }
  return "";
}

function initStore() {
  const url = safeStoreUrl(TEAM_STORE_URL);
  if (!url) return;
  document.querySelectorAll("[data-store-link]").forEach((link) => {
    link.href = url;
    link.hidden = false;
  });
  document.querySelectorAll("[data-store-soon]").forEach((el) => {
    el.hidden = true;
  });
}

function initCopy() {
  document.querySelectorAll("[data-copy-email]").forEach((button) => {
    const original = button.textContent;
    button.addEventListener("click", async () => {
      try {
        if (!navigator.clipboard) throw new Error("clipboard");
        await navigator.clipboard.writeText(CLUB_EMAIL);
        button.textContent = "Copied";
      } catch (error) {
        button.textContent = CLUB_EMAIL;
      }
      window.setTimeout(() => {
        button.textContent = original;
      }, 2000);
    });
  });
}

function initPrint() {
  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });
}

function initLightbox() {
  const dialog = document.querySelector("#lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const caption = dialog.querySelector("figcaption");
  const closeBtn = dialog.querySelector("[data-lightbox-close]");
  const figure = dialog.querySelector("figure");
  if (!caption || !figure) return;
  let img = dialog.querySelector("img");
  if (!img) {
    img = document.createElement("img");
    img.alt = "";
    figure.insertBefore(img, caption);
  }

  document.querySelectorAll("[data-full]").forEach((button) => {
    button.addEventListener("click", () => {
      const full = button.getAttribute("data-full");
      const text = button.getAttribute("data-caption") || "";
      if (!full) return;
      img.src = full;
      img.alt = text;
      caption.textContent = text;
      dialog.showModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => dialog.close());
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    img.removeAttribute("src");
  });
}

const PACIFIC = "America/Los_Angeles";
const EMPTY_SCHEDULE = "No events scheduled yet — syncs automatically from GameChanger";

function initSchedule() {
  const list = document.querySelector("#schedule-list");
  const tabs = [...document.querySelectorAll(".filters [role='tab']")];
  if (!list || tabs.length === 0) return;

  let active = "all";
  let data = null;
  let failed = false;

  function select(team, tab) {
    active = team;
    tabs.forEach((button) => {
      button.setAttribute("aria-selected", button === tab ? "true" : "false");
    });
    if (tab.id) list.setAttribute("aria-labelledby", tab.id);
    render();
  }

  tabs.forEach((button, index) => {
    button.addEventListener("click", () => select(button.getAttribute("data-team") || "all", button));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      select(next.getAttribute("data-team") || "all", next);
    });
  });

  function render() {
    if (failed) return;
    list.replaceChildren();
    if (!data) {
      list.append(note("Loading schedule…", "schedule-status"));
      return;
    }
    const events = upcomingEvents(data.events || []).filter((event) => {
      return active === "all" || event.team === active;
    });
    if (events.length === 0) {
      list.append(note(EMPTY_SCHEDULE, "schedule-empty"));
      return;
    }
    groupSchedule(events).forEach((block) => {
      if (block.type === "tournament") list.append(tournamentCard(block.tournament, block.games));
      else list.append(gameCard(block.event));
    });
  }

  render();

  fetch("data/schedule.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("schedule");
      return response.json();
    })
    .then((json) => {
      data = json && typeof json === "object" ? json : { events: [] };
      applyRecords(data.teams);
      render();
    })
    .catch(() => {
      failed = true;
      list.replaceChildren();
      list.append(note("Schedule could not be loaded. Brackets and family updates are posted in GameChanger.", "schedule-empty"));
    });
}

function note(text, className) {
  const paragraph = document.createElement("p");
  paragraph.className = className;
  paragraph.textContent = text;
  return paragraph;
}

function applyRecords(teams) {
  if (!teams) return;
  document.querySelectorAll("[data-record]").forEach((node) => {
    const record = teams[node.getAttribute("data-record")] && teams[node.getAttribute("data-record")].record;
    if (!record) return;
    const win = Number(record.win) || 0;
    const loss = Number(record.loss) || 0;
    const tie = Number(record.tie) || 0;
    const score = node.querySelector(".record-score");
    const sr = node.querySelector(".record-sr");
    if (score) score.textContent = win + "–" + loss + "–" + tie;
    if (sr) sr.textContent = "Spring 2027 record, " + win + " wins, " + loss + " losses, " + tie + " ties";
  });
}

function upcomingEvents(events) {
  const today = pacificToday();
  const now = Date.now();
  return events
    .filter((event) => event && event.start && (event.allDay ? (event.end || event.start) >= today : Date.parse(event.end || event.start) >= now))
    .sort((a, b) => String(a.start).localeCompare(String(b.start)) || String(a.title || "").localeCompare(String(b.title || "")));
}

function pacificToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PACIFIC,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function dayKey(event) {
  if (event.allDay) return String(event.start).slice(0, 10);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PACIFIC,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(event.start));
}

function formatDayHeading(value) {
  const parts = value.split("-").map(Number);
  const noon = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(noon);
}

function formatClock(iso) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function clockRange(start, end) {
  const open = formatClock(start);
  if (!end) return open + " PT";
  return open + "–" + formatClock(end) + " PT";
}

function formatRange(start, end) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const s = start.slice(0, 10).split("-").map(Number);
  const e = end.slice(0, 10).split("-").map(Number);
  if (s[0] === e[0] && s[1] === e[1]) return months[s[1] - 1] + " " + s[2] + "–" + e[2] + ", " + s[0];
  if (s[0] === e[0]) return months[s[1] - 1] + " " + s[2] + "–" + months[e[1] - 1] + " " + e[2] + ", " + s[0];
  return months[s[1] - 1] + " " + s[2] + ", " + s[0] + " – " + months[e[1] - 1] + " " + e[2] + ", " + e[0];
}

function eventKind(event) {
  if (event.kind === "tournament" || event.kind === "game" || event.kind === "event") return event.kind;
  const title = event.title || "";
  const detail = event.detail || "";
  const matchup = /(?:^|\s)(?:@|vs\.?|versus)(?:\s|$)/i.test(title);
  const tournamentWord = /\b(tournaments?|classics?|bash|showcase|invitational|jamboree)\b/i.test(title + " " + detail);
  const multi = event.start && event.end && String(event.start).slice(0, 10) !== String(event.end).slice(0, 10);
  if (matchup && !event.allDay) return "game";
  if (event.allDay || multi || (tournamentWord && !matchup)) return "tournament";
  if (matchup) return "game";
  return "event";
}

function dateOnly(value) {
  return String(value || "").slice(0, 10);
}

function groupSchedule(events) {
  const claimed = new Set();
  const blocks = [];
  events.filter((event) => eventKind(event) === "tournament").forEach((tournament) => {
    const games = events.filter((event) => {
      if (event === tournament || event.team !== tournament.team || eventKind(event) === "tournament") return false;
      return dayKey(event) >= dateOnly(tournament.start) && dayKey(event) <= dateOnly(tournament.end || tournament.start);
    });
    games.forEach((game) => claimed.add(game));
    games.sort((a, b) => String(a.start).localeCompare(String(b.start)));
    blocks.push({ type: "tournament", tournament: tournament, games: games, sort: dateOnly(tournament.start) });
  });
  events.forEach((event) => {
    if (eventKind(event) === "tournament" || claimed.has(event)) return;
    blocks.push({ type: "item", event: event, sort: event.start });
  });
  blocks.sort((a, b) => String(a.sort).localeCompare(String(b.sort)) || String((a.tournament || a.event).title || "").localeCompare(String((b.tournament || b.event).title || "")));
  return blocks;
}

function kindPill(text, modifier) {
  const pill = document.createElement("span");
  pill.className = "kind-pill " + modifier;
  pill.textContent = text;
  return pill;
}

function teamBadge(team) {
  const badge = document.createElement("p");
  badge.className = "team-badge";
  badge.textContent = team || "";
  return badge;
}

function placeLine(event) {
  return [event.field, event.location].filter(Boolean).join(" · ");
}

function tournamentCard(event, games) {
  const article = document.createElement("article");
  article.className = "tournament-card";
  const top = document.createElement("div");
  top.className = "game-top";
  const multi = dateOnly(event.end) && dateOnly(event.end) !== dateOnly(event.start);
  top.append(kindPill(multi ? "Multi-day event" : "Tournament", "kind-pill-tournament"), teamBadge(event.team));
  const dates = document.createElement("p");
  dates.className = "tournament-dates";
  dates.textContent = multi ? formatRange(event.start, event.end) : formatDayHeading(dateOnly(event.start));
  const title = document.createElement("h3");
  title.textContent = event.title || "";
  article.append(top, dates, title);
  if (event.detail) {
    const detail = document.createElement("p");
    detail.className = "tournament-detail";
    detail.textContent = event.detail;
    article.append(detail);
  }
  const place = placeLine(event);
  if (place) {
    const line = document.createElement("p");
    line.className = "tournament-place";
    line.textContent = place;
    article.append(line);
  }
  if (!games.length) {
    const tba = document.createElement("p");
    tba.className = "tournament-tba";
    tba.textContent = "Game times & matchups TBA";
    article.append(tba);
  } else {
    const nested = document.createElement("div");
    nested.className = "nested-games";
    const label = document.createElement("p");
    label.className = "nested-label";
    label.textContent = "Scheduled games";
    nested.append(label);
    games.forEach((game) => nested.append(gameCard(game)));
    article.append(nested);
  }
  return article;
}

function gameCard(event) {
  const kind = eventKind(event);
  const article = document.createElement("article");
  article.className = kind === "event" ? "game game-event" : "game";
  const top = document.createElement("div");
  top.className = "game-top";
  const time = document.createElement("p");
  time.className = "game-time";
  const when = kind === "game" || !event.allDay
    ? formatShortDay(dayKey(event)) + " · " + clockRange(event.start, event.end)
    : (event.end && dateOnly(event.end) !== dateOnly(event.start) ? formatRange(event.start, event.end) : "All day");
  time.textContent = when;
  top.append(
    kindPill(kind === "event" ? "Event" : "Game", kind === "event" ? "kind-pill-event" : "kind-pill-game"),
    teamBadge(event.team)
  );
  const title = document.createElement("h3");
  title.textContent = event.title || "";
  article.append(top, time, title);
  if (event.detail) {
    const detail = document.createElement("p");
    detail.className = "game-detail";
    detail.textContent = event.detail;
    article.append(detail);
  }
  const place = placeLine(event);
  if (place) {
    const line = document.createElement("p");
    line.className = "game-place";
    line.textContent = place;
    article.append(line);
  }
  return article;
}

function formatShortDay(value) {
  const parts = value.split("-").map(Number);
  const noon = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(noon);
}

ready(() => {
  initNav();
  initStore();
  initCopy();
  initPrint();
  initLightbox();
  initSchedule();
});

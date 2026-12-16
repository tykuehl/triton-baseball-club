"use strict";

/**
 * Online team store.
 * Leave this as an empty string until the store is ready.
 * When you set an http(s) URL, the shop button is shown and the
 * "Online Team Store — Opening Soon" banner is hidden.
 */
const TEAM_STORE_URL = "";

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

  const mq = window.matchMedia("(max-width: 1179px)");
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

/**
 * Homepage Team Gear preview. Mirrors every item in gear.html.
 * The four tiles in index.html stay in the markup as a no-JS fallback.
 * Each visit replaces them once with four items from different categories.
 */
const TEAM_STORE_ITEMS = [
  ["Navy Performance Tee", "T-Shirts", "gear.html#store-tees", "assets/tritons-navy-tee.jpg", true],
  ["Heather Grey Wordmark Tee", "T-Shirts", "gear.html#store-tees", "assets/store/01-heather-grey-tee.jpg"],
  ["White Trident Tee", "T-Shirts", "gear.html#store-tees", "assets/store/02-white-trident-tee.jpg"],
  ["Navy Right-Chest Trident Tee", "T-Shirts", "gear.html#store-tees", "assets/store/18-navy-trident-tee.jpg"],
  ["Navy Trident & Player Number Tee", "T-Shirts", "gear.html#store-tees", "assets/store/19-navy-trident-number-tee.jpg"],
  ["Neon Green Wordmark Tee", "T-Shirts", "gear.html#store-tees", "assets/store/23-neon-green-wordmark-tee.jpg"],
  ["Women's Heather Grey V-Neck Tee", "Women's V-Necks", "gear.html#store-vnecks", "assets/store/20-womens-vneck-grey.jpg"],
  ["Women's White V-Neck Tee", "Women's V-Necks", "gear.html#store-vnecks", "assets/store/21-womens-vneck-white.jpg"],
  ["Women's Navy V-Neck Tee", "Women's V-Necks", "gear.html#store-vnecks", "assets/store/22-womens-vneck-navy.jpg"],
  ["Women's Neon Green V-Neck Tee", "Women's V-Necks", "gear.html#store-vnecks", "assets/store/25-womens-neon-green-vneck.jpg"],
  ["Women's Navy Racerback Tank", "Women's Racerback Tanks", "gear.html#store-racerbacks", "assets/store/27-womens-racerback-navy.jpg"],
  ["Women's Heather Grey Racerback Tank", "Women's Racerback Tanks", "gear.html#store-racerbacks", "assets/store/28-womens-racerback-grey.jpg"],
  ["Women's White Racerback Tank", "Women's Racerback Tanks", "gear.html#store-racerbacks", "assets/store/29-womens-racerback-white.jpg"],
  ["Women's Neon Green Racerback Tank", "Women's Racerback Tanks", "gear.html#store-racerbacks", "assets/store/30-womens-racerback-neon-green.jpg"],
  ["Navy Long Sleeve Tee", "Long Sleeve", "gear.html#store-long-sleeve", "assets/store/05-navy-long-sleeve-tee.jpg"],
  ["Heather Grey Long Sleeve Tee", "Long Sleeve", "gear.html#store-long-sleeve", "assets/store/16-heather-grey-long-sleeve.jpg"],
  ["Navy Pullover Hoodie", "Hoodies", "gear.html#store-hoodies", "assets/store/03-navy-pullover-hoodie.jpg"],
  ["Heather Grey Pullover Hoodie", "Hoodies", "gear.html#store-hoodies", "assets/store/14-heather-grey-hoodie.jpg"],
  ["White Pullover Hoodie", "Hoodies", "gear.html#store-hoodies", "assets/store/16-white-hoodie.jpg"],
  ["Heather Grey Crewneck Sweatshirt", "Crewnecks & Quarter-Zips", "gear.html#store-sweatshirts", "assets/store/04-heather-grey-crewneck.jpg"],
  ["Navy Crewneck Sweatshirt", "Crewnecks & Quarter-Zips", "gear.html#store-sweatshirts", "assets/store/15-navy-crewneck.jpg"],
  ["White Crewneck Sweatshirt", "Crewnecks & Quarter-Zips", "gear.html#store-sweatshirts", "assets/store/17-white-crewneck.jpg"],
  ["Navy Quarter-Zip Pullover", "Crewnecks & Quarter-Zips", "gear.html#store-sweatshirts", "assets/store/10-navy-quarter-zip.jpg"],
  ["Navy Short-Sleeve Cage Jacket", "Crewnecks & Quarter-Zips", "gear.html#store-sweatshirts", "assets/store/31-navy-cage-jacket.jpg"],
  ["All-Navy Team Hat", "Hats", "gear.html#store-hats", "assets/store/26-all-navy-team-hat.jpg"],
  ["White & Navy Trucker Cap", "Hats", "gear.html#store-hats", "assets/store/06-alt-hat-white-navy-trucker.jpg"],
  ["Heather Grey & Navy Cap", "Hats", "gear.html#store-hats", "assets/store/07-alt-hat-grey-navy-cap.jpg"],
  ["All-Navy White Outline Trident Cap", "Hats", "gear.html#store-hats", "assets/store/11-alt-hat-navy-white-outline.jpg"],
  ["Navy & White Mesh Trucker Cap", "Hats", "gear.html#store-hats", "assets/store/12-alt-hat-navy-white-mesh-trucker.jpg"],
  ["Neon Green Front / Navy Cap", "Hats", "gear.html#store-hats", "assets/store/13-alt-hat-green-front-navy.jpg"],
  ["Navy Trident Knit Beanie", "Beanies", "gear.html#store-beanies", "assets/store/09-navy-knit-beanie.jpg"],
  ["Navy Wordmark Knit Beanie", "Beanies", "gear.html#store-beanies", "assets/store/17-navy-wordmark-beanie.jpg"],
  ["Neon Green Trident Knit Beanie", "Beanies", "gear.html#store-beanies", "assets/store/24-neon-green-beanie.jpg"],
  ["Youth Sibling Jersey Tee", "Youth", "gear.html#store-siblings", "assets/store/08-youth-sibling-jersey-tee.jpg"],
].map((row) => ({
  name: row[0],
  tag: row[1],
  href: row[2],
  src: row[3],
  wide: row[4] === true,
}));

function shuffleStoreItems(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  return copy;
}

function pickStorePreview(items, count) {
  const byTag = new Map();
  items.forEach((item) => {
    const group = byTag.get(item.tag);
    if (group) group.push(item);
    else byTag.set(item.tag, [item]);
  });

  const picked = [];
  const used = new Set();
  shuffleStoreItems([...byTag.keys()]).forEach((tag) => {
    if (picked.length >= count) return;
    const choices = byTag.get(tag).filter((item) => !used.has(item));
    if (!choices.length) return;
    const choice = choices[Math.floor(Math.random() * choices.length)];
    used.add(choice);
    picked.push(choice);
  });

  if (picked.length < count) {
    shuffleStoreItems(items).forEach((item) => {
      if (picked.length >= count || used.has(item)) return;
      used.add(item);
      picked.push(item);
    });
  }

  return shuffleStoreItems(picked);
}

function storePreviewCard(item) {
  const li = document.createElement("li");
  const link = document.createElement("a");
  link.href = item.href;

  const photo = document.createElement("span");
  photo.className = "store-preview-photo";
  const img = document.createElement("img");
  img.src = item.src;
  img.width = 800;
  img.height = 800;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  if (item.wide) img.className = "store-photo-wide";
  photo.append(img);

  const copy = document.createElement("span");
  copy.className = "store-preview-copy";
  const tag = document.createElement("span");
  tag.className = "store-preview-tag";
  tag.textContent = item.tag;
  const name = document.createElement("span");
  name.className = "store-preview-name";
  name.textContent = item.name;
  copy.append(tag, name);

  link.append(photo, copy);
  li.append(link);
  return li;
}

function initStorePreview() {
  const list = document.querySelector("[data-store-preview]");
  if (!list || list.dataset.previewReady === "1") return;
  if (TEAM_STORE_ITEMS.length < 4) return;
  const picks = pickStorePreview(TEAM_STORE_ITEMS, 4);
  if (picks.length < 4) return;
  list.replaceChildren(...picks.map(storePreviewCard));
  list.dataset.previewReady = "1";
}

function initCoiRequest() {
  const link = document.querySelector("#request-coi");
  const topic = document.querySelector("#contact-topic");
  const form = document.querySelector("#contact-form");
  if (!topic || !form) return;
  const coiTopic = "Certificate of Insurance (COI) Request";

  function selectCoi() {
    topic.value = coiTopic;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    topic.focus({ preventScroll: true });
  }

  if (link) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      selectCoi();
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (window.location.hash === "#coi" || params.get("topic") === "coi") {
    selectCoi();
  }
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  const status = document.querySelector("#contact-form-status");
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.dataset.submitting === "1") return;

    const originalText = button.textContent.trim() || "Send Message";
    form.dataset.submitting = "1";
    button.disabled = true;
    button.textContent = "Sending...";
    if (status) {
      status.hidden = true;
      status.textContent = "";
      status.className = "form-status";
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        throw new Error("Web3Forms rejected the message");
      }
      form.reset();
      if (status) {
        status.className = "form-status is-success";
        status.textContent = "Message sent! Thanks for reaching out — we'll get back to you soon.";
        status.hidden = false;
      }
    } catch {
      if (status) {
        status.className = "form-status is-error";
        status.textContent = "Something went wrong sending your message. Please try again in a moment.";
        status.hidden = false;
      }
    } finally {
      button.disabled = false;
      button.textContent = originalText;
      delete form.dataset.submitting;
    }
  });
}

function initPrint() {
  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => {
      document.body.classList.add("print-rosters");
      const printMedia = window.matchMedia("print");
      let restored = false;
      const restore = () => {
        if (restored) return;
        restored = true;
        document.body.classList.remove("print-rosters");
        window.removeEventListener("afterprint", restore);
        printMedia.removeEventListener("change", onMedia);
      };
      const onMedia = (event) => {
        if (!event.matches) restore();
      };
      window.addEventListener("afterprint", restore);
      printMedia.addEventListener("change", onMedia);
      try {
        window.print();
      } catch (error) {
        restore();
      }
    });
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
const NO_FINALS = "No final scores yet — Spring 2027 opens Jan 29";
let gcLinks = {};

function loadScheduleJson() {
  const needed = document.querySelector("[data-record], #schedule-list, #records-root, #home-upcoming-schedule");
  if (!needed) return Promise.resolve(null);
  return fetch("data/schedule.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("schedule");
      return response.json();
    })
    .then((json) => (json && typeof json === "object" ? json : { events: [], teams: {} }))
    .catch(() => null);
}

function initSchedule(schedulePromise) {
  const list = document.querySelector("#schedule-list");
  const teamTabs = [...document.querySelectorAll(".team-filters [role='tab']")];
  const statusTabs = [...document.querySelectorAll(".status-filters [role='tab']")];
  if (!list || teamTabs.length === 0) return;

  let activeTeam = "all";
  let activeStatus = "all";
  let data = null;
  let failed = false;

  function wireTabs(tabs, read, apply) {
    tabs.forEach((button, index) => {
      button.addEventListener("click", () => apply(read(button), button));
      button.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(index + direction + tabs.length) % tabs.length];
        next.focus();
        apply(read(next), next);
      });
    });
  }

  function selectTeam(team, tab) {
    activeTeam = team;
    teamTabs.forEach((button) => button.setAttribute("aria-selected", button === tab ? "true" : "false"));
    if (tab && tab.id) list.setAttribute("aria-labelledby", tab.id);
    render();
  }

  function selectStatus(status, tab) {
    activeStatus = status;
    statusTabs.forEach((button) => button.setAttribute("aria-selected", button === tab ? "true" : "false"));
    render();
  }

  wireTabs(teamTabs, (button) => button.getAttribute("data-team") || "all", selectTeam);
  wireTabs(statusTabs, (button) => button.getAttribute("data-status") || "all", selectStatus);

  function render() {
    if (failed) return;
    list.replaceChildren();
    if (!data) {
      list.append(note("Loading schedule…", "schedule-status"));
      return;
    }
    const events = (data.events || []).filter((event) => event && event.start && (activeTeam === "all" || event.team === activeTeam));
    events.sort((a, b) => String(a.start).localeCompare(String(b.start)) || String(a.title || "").localeCompare(String(b.title || "")));
    if (activeStatus === "practices") {
      const today = pacificToday();
      const practices = events.filter((event) => isPracticeEvent(event) && dayKey(event) >= today);
      if (practices.length === 0) {
        list.append(note("No upcoming practices posted for this team yet. Check GameChanger for the latest.", "schedule-empty"));
        return;
      }
      practices.forEach((event) => list.append(gameCard(event)));
      return;
    }
    const blocks = filterBlocks(groupSchedule(events), activeStatus);
    if (blocks.length === 0) {
      const message = activeStatus === "results" ? NO_FINALS : EMPTY_SCHEDULE;
      list.append(note(message, "schedule-empty"));
      return;
    }
    blocks.forEach((block) => {
      if (block.type === "tournament") list.append(tournamentCard(block.tournament, block.games));
      else list.append(gameCard(block.event));
    });
  }

  render();
  schedulePromise.then((json) => {
    if (!json) {
      failed = true;
      list.replaceChildren();
      list.append(note("Schedule could not be loaded. Brackets and family updates are posted in GameChanger.", "schedule-empty"));
      return;
    }
    data = json;
    gcLinks = {};
    Object.entries(json.teams || {}).forEach(([team, info]) => {
      if (info && info.gamechanger) gcLinks[team] = info.gamechanger;
    });
    applyRecords(json.teams);
    render();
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

function isPracticeLabel(value) {
  if (Array.isArray(value)) return value.some(isPracticeLabel);
  const label = String(value || "").trim().toLowerCase();
  return label === "practice" || label === "practices";
}

// Calendar feeds store kind as game, tournament, or event. A practice is an
// explicit practice label, or a practice / workout / cage / indoor-practice
// title that is not a head-to-head game or a named tournament.
function isPracticeEvent(event) {
  if (!event || typeof event !== "object") return false;
  if (isPracticeLabel(event.kind) || isPracticeLabel(event.type) || isPracticeLabel(event.category)) return true;

  const title = String(event.title || "").replace(/\s+/g, " ").trim();
  if (!title) return false;

  const versus = /(?:^|\s)(?:vs\.?|versus)(?:\s|$)/i.test(title);
  const atMatch = title.match(/(?:^|\s)@(?:\s|$)/);
  const head = atMatch ? title.slice(0, atMatch.index) : title;
  const tournamentName = /\b(?:tournaments?|classics?|bash|showcase|invitational|jamboree)\b/i.test(title);
  const sessionInHead = /\b(?:practices?|workouts?|batting\s+cages?|hitting\s+cages?|indoor\s+practices?|cages?)\b/i.test(head);

  // "Practice vs Alumni" is a game. "@" before a place ("Practice @ Tumwater") is not.
  if (versus) return false;
  if (atMatch && !sessionInHead) return false;
  if (tournamentName && !/^(?:practices?|workouts?|batting\s+cages?|hitting\s+cages?|indoor\s+practices?)\b/i.test(title)) return false;
  if (/\b(?:practices?|workouts?|batting\s+cages?|hitting\s+cages?|indoor\s+practices?)\b/i.test(head)) return true;
  if (/^indoor(?:\s+(?:practice|workout|session|cage|cages?|hitting|bp))?(?:\s*(?:@|[-:–—|]).*)?$/i.test(title)) return true;
  if (/\bcages?\b/i.test(head)) return true;
  return false;
}

function eventKind(event) {
  if (isPracticeEvent(event)) return "practice";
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
      if (event === tournament || event.team !== tournament.team || eventKind(event) === "tournament" || eventKind(event) === "practice") return false;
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

function displayLocation(location) {
  return String(location || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(", ");
}

function isLinkableLocation(location) {
  const value = String(location || "").replace(/\s+/g, " ").trim().toLowerCase();
  return value !== "" && value !== "tbd" && value !== "location tbd";
}

function mapsLink(location, label) {
  const link = document.createElement("a");
  link.className = "place-link";
  const query = String(location || "").replace(/\s+/g, " ").trim();
  link.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = " (opens in a new tab)";
  link.append(note);
  return link;
}

function appendPlace(parent, event, className) {
  const field = String(event.field || "").replace(/\s+/g, " ").trim();
  const shown = displayLocation(event.location);
  if (!field && !shown) return;

  const line = document.createElement("p");
  line.className = className;
  if (field) line.append(document.createTextNode(field));
  if (field && shown) line.append(document.createTextNode(" · "));
  if (shown && isLinkableLocation(event.location)) line.append(mapsLink(event.location, shown));
  else if (shown) line.append(document.createTextNode(shown));
  parent.append(line);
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
  appendPlace(article, event, "tournament-place");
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

function filterBlocks(blocks, statusFilter) {
  const today = pacificToday();
  if (statusFilter === "results") {
    return blocks.flatMap((block) => {
      if (block.type === "tournament") {
        const finals = block.games.filter((game) => game.status === "final");
        return finals.length ? [{ type: "tournament", tournament: block.tournament, games: finals, sort: block.sort }] : [];
      }
      return block.event.status === "final" ? [block] : [];
    });
  }
  if (statusFilter === "upcoming") {
    return blocks.flatMap((block) => {
      if (block.type === "tournament") {
        const upcoming = block.games.filter((game) => game.status !== "final");
        const end = dateOnly(block.tournament.end || block.tournament.start);
        if (end < today && upcoming.length === 0) return [];
        return [{ type: "tournament", tournament: block.tournament, games: upcoming, sort: block.sort }];
      }
      return block.event.status === "final" ? [] : [block];
    });
  }
  return blocks;
}

function resultPill(event) {
  if (event.status === "in_progress") {
    const pill = document.createElement("p");
    pill.className = "result-pill result-live";
    pill.textContent = "In progress";
    return pill;
  }
  if (event.status !== "final" || !event.result) return null;
  const hasScore = event.team_score != null && event.opponent_score != null;
  const score = hasScore ? " " + event.team_score + "–" + event.opponent_score : "";
  const pill = document.createElement("p");
  pill.className = "result-pill result-" + String(event.result).toLowerCase();
  pill.textContent = "FINAL · " + event.result + score;
  return pill;
}

function gameCard(event) {
  const kind = eventKind(event);
  const article = document.createElement("article");
  article.className = kind === "practice" ? "game game-practice" : kind === "event" ? "game game-event" : "game";
  const top = document.createElement("div");
  top.className = "game-top";
  const time = document.createElement("p");
  time.className = "game-time";
  const when = kind === "game" || !event.allDay
    ? formatShortDay(dayKey(event)) + " · " + clockRange(event.start, event.end)
    : (event.end && dateOnly(event.end) !== dateOnly(event.start) ? formatRange(event.start, event.end) : "All day");
  time.textContent = when;
  top.append(
    kindPill(
      kind === "practice" ? "Practice" : kind === "event" ? "Event" : "Game",
      kind === "practice" ? "kind-pill-practice" : kind === "event" ? "kind-pill-event" : "kind-pill-game"
    ),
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
  appendPlace(article, event, "game-place");
  const pill = resultPill(event);
  if (pill) article.append(pill);
  if (event.status === "final" && gcLinks[event.team]) {
    const link = document.createElement("a");
    link.className = "box-score";
    link.href = gcLinks[event.team];
    link.textContent = "Full box score on GameChanger";
    article.append(link);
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

function recordTotals(teams) {
  return ["10U", "11U", "12U"].reduce((total, team) => {
    const record = teams && teams[team] && teams[team].record ? teams[team].record : {};
    total.win += Number(record.win) || 0;
    total.loss += Number(record.loss) || 0;
    total.tie += Number(record.tie) || 0;
    return total;
  }, { win: 0, loss: 0, tie: 0 });
}

function winPercent(win, loss, tie) {
  const played = win + loss + tie;
  if (!played) return null;
  const pct = win / played;
  return Number.isFinite(pct) ? pct : null;
}

function formatWinPercent(win, loss, tie) {
  const pct = winPercent(win, loss, tie);
  if (pct == null) return "—";
  const text = pct.toFixed(3);
  return text.charAt(0) === "0" ? text.slice(1) : text;
}

function formatRecord(win, loss, tie) {
  return win + "–" + loss + "–" + tie;
}

function runDifferential(events) {
  let scored = 0;
  let diff = 0;
  (events || []).forEach((event) => {
    if (event.status !== "final" || event.team_score == null || event.opponent_score == null) return;
    scored += 1;
    diff += Number(event.team_score) - Number(event.opponent_score);
  });
  return scored ? diff : null;
}

function formatDiff(diff) {
  if (diff == null || Number.isNaN(diff)) return "—";
  if (diff > 0) return "+" + diff;
  return String(diff);
}

function nextScheduledGame(events, team) {
  const now = Date.now();
  return (events || [])
    .filter((event) => event.team === team && eventKind(event) === "game" && event.status !== "final")
    .filter((event) => {
      const start = Date.parse(event.start);
      return Number.isFinite(start) && start >= now;
    })
    .sort((a, b) => String(a.start).localeCompare(String(b.start)))[0] || null;
}

function initRecords(schedulePromise) {
  const root = document.querySelector("#records-root");
  if (!root) return;
  schedulePromise.then((json) => {
    if (!json) {
      const banner = document.querySelector("#club-record");
      if (banner) banner.textContent = "—";
      return;
    }
    const teams = json.teams || {};
    const totals = recordTotals(teams);
    const played = totals.win + totals.loss + totals.tie;
    const recordNode = document.querySelector("#club-record");
    const pctNode = document.querySelector("#club-pct");
    const gamesNode = document.querySelector("#club-games");
    const diffNode = document.querySelector("#club-diff");
    if (recordNode) recordNode.textContent = formatRecord(totals.win, totals.loss, totals.tie);
    if (pctNode) pctNode.textContent = formatWinPercent(totals.win, totals.loss, totals.tie);
    if (gamesNode) gamesNode.textContent = String(played);
    if (diffNode) diffNode.textContent = formatDiff(runDifferential(json.events));
    document.querySelectorAll("[data-standing]").forEach((card) => {
      const team = card.getAttribute("data-standing");
      const record = teams[team] && teams[team].record ? teams[team].record : { win: 0, loss: 0, tie: 0 };
      const win = Number(record.win) || 0;
      const loss = Number(record.loss) || 0;
      const tie = Number(record.tie) || 0;
      const recordLine = card.querySelector("[data-standing-record]");
      const pctLine = card.querySelector("[data-standing-pct]");
      const nextLine = card.querySelector("[data-standing-next]");
      if (recordLine) recordLine.textContent = formatRecord(win, loss, tie);
      if (pctLine) pctLine.textContent = formatWinPercent(win, loss, tie);
      if (nextLine) {
        const next = nextScheduledGame(json.events, team);
        nextLine.replaceChildren();
        if (!next) {
          nextLine.textContent = "Schedule TBA";
        } else {
          const when = document.createElement("span");
          when.className = "next-when";
          when.textContent = formatShortDay(dayKey(next)) + " · " + clockRange(next.start, next.end);
          const title = document.createElement("span");
          title.className = "next-title";
          title.textContent = next.title || "";
          nextLine.append(when, title);
        }
      }
    });
    const recent = document.querySelector("#recent-scores");
    if (!recent) return;
    const finals = (json.events || [])
      .filter((event) => event.status === "final" && event.result)
      .sort((a, b) => String(b.start).localeCompare(String(a.start)));
    if (!finals.length) return;
    recent.replaceChildren();
    finals.forEach((event) => {
      const item = document.createElement("article");
      item.className = "recent-score";
      const pill = resultPill(event);
      const title = document.createElement("h3");
      title.textContent = event.title || "";
      const meta = document.createElement("p");
      meta.textContent = (event.team || "") + " · " + formatShortDay(dayKey(event));
      if (pill) item.append(pill);
      item.append(title, meta);
      recent.append(item);
    });
  });
}

/* ---------- Trophy Case (data/trophy-case.json) ---------- */
const TROPHY_TEAMS = ["10U", "11U", "12U"];

function trophyText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max || 200) : "";
}

function trophyPhoto(value) {
  const path = trophyText(value, 300);
  if (/^https:\/\/[^\s"'<>]+$/i.test(path)) return path;
  if (/^assets\/[\w./-]+$/.test(path) && !path.includes("..")) return path;
  return "";
}

function trophyDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trophyText(value, 10));
  if (!match) return "";
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], 12));
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function trophySort(a, b) {
  return trophyText(b.date, 10).localeCompare(trophyText(a.date, 10));
}

function trophyPill(team) {
  const pill = document.createElement("span");
  pill.className = "team-pill";
  pill.textContent = team;
  return pill;
}

function trophyEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function bannerCard(entry, index, total) {
  const team = trophyText(entry.team, 3).toUpperCase();
  const tournament = trophyText(entry.tournament, 120);
  if (!TROPHY_TEAMS.includes(team) || !tournament) return null;
  const card = trophyEl("article", "banner-card");
  const photoWrap = trophyEl("div", "banner-photo");
  const src = trophyPhoto(entry.photo);
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = trophyText(entry.photoAlt, 200) || team + " Tritons team photo, " + tournament;
    img.width = 1200;
    img.height = 800;
    img.loading = index === 0 ? "eager" : "lazy";
    img.decoding = "async";
    photoWrap.append(img);
  } else {
    photoWrap.classList.add("banner-photo-empty");
    photoWrap.setAttribute("aria-hidden", "true");
    const mark = document.createElement("img");
    mark.src = "assets/trident-transparent.png";
    mark.alt = "";
    mark.width = 305;
    mark.height = 640;
    photoWrap.append(mark);
  }
  photoWrap.append(trophyEl("span", "banner-flag", trophyText(entry.result, 40) || "Champions"));
  const body = trophyEl("div", "banner-body");
  body.append(trophyEl("p", "banner-num", "Banner #" + (total - index)));
  body.append(trophyEl("h3", "", tournament));
  const meta = trophyEl("p", "banner-meta");
  meta.append(trophyPill(team));
  const date = trophyDate(entry.date);
  if (date) meta.append(trophyEl("span", "", date));
  body.append(meta);
  const note = trophyText(entry.announcement, 400);
  if (note) body.append(trophyEl("p", "banner-announce", note));
  card.append(photoWrap, body);
  return card;
}

function honorCard(entry) {
  const player = trophyText(entry.player, 80);
  const award = trophyText(entry.award, 80);
  const team = trophyText(entry.team, 3).toUpperCase();
  if (!player || !award || !TROPHY_TEAMS.includes(team)) return null;
  const card = trophyEl("article", "honor-card");
  const jersey = Number.isInteger(entry.jersey) && entry.jersey >= 0 && entry.jersey <= 99 ? entry.jersey : null;
  if (jersey !== null) {
    const badge = trophyEl("span", "jersey-badge", "#" + jersey);
    badge.setAttribute("aria-hidden", "true");
    card.append(badge);
  }
  const body = trophyEl("div", "honor-body");
  body.append(trophyEl("p", "honor-award", award));
  const name = trophyEl("h3", "", player);
  name.setAttribute("translate", "no");
  if (jersey !== null) {
    const sr = trophyEl("span", "sr-only", "Jersey " + jersey + ", ");
    name.prepend(sr);
  }
  body.append(name);
  const meta = trophyEl("p", "honor-meta");
  meta.append(trophyPill(team));
  const tournament = trophyText(entry.tournament, 120);
  if (tournament) meta.append(trophyEl("span", "", tournament));
  const date = trophyDate(entry.date);
  if (date) meta.append(trophyEl("span", "", date));
  body.append(meta);
  const src = trophyPhoto(entry.photo);
  if (src) {
    const img = trophyEl("img", "honor-photo");
    img.src = src;
    img.alt = trophyText(entry.photoAlt, 200) || player + ", " + award;
    img.loading = "lazy";
    img.decoding = "async";
    body.append(img);
  }
  card.append(body);
  return card;
}

function fillTrophyList(list, emptyId, entries, build) {
  if (!list) return;
  const cards = (Array.isArray(entries) ? entries : [])
    .filter((entry) => entry && typeof entry === "object")
    .sort(trophySort)
    .map((entry, index, all) => build(entry, index, all.length))
    .filter(Boolean);
  if (!cards.length) return;
  const empty = document.getElementById(emptyId);
  if (empty) empty.remove();
  list.append(...cards);
}

function initTrophyCase() {
  const banners = document.querySelector("[data-banner-list]");
  const honors = document.querySelector("[data-honor-list]");
  if (!banners && !honors) return;
  fetch("data/trophy-case.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("trophy-case");
      return response.json();
    })
    .then((json) => {
      if (!json || typeof json !== "object") return;
      fillTrophyList(banners, "banner-empty", json.banners, (entry, index, total) => bannerCard(entry, index, total));
      fillTrophyList(honors, "honor-empty", json.honors, (entry) => honorCard(entry));
    })
    .catch(() => {
      /* Leave the Spring 2027 empty states in place. */
    });
}

const HOME_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function homeUpcomingEmpty() {
  const item = document.createElement("li");
  item.className = "upcoming-empty";
  item.textContent = "Spring 2027 schedules sync automatically from GameChanger.";
  return item;
}

function pacificDay(value) {
  const raw = String(value || "");
  if (!raw) return "";
  if (raw.indexOf("T") === -1) return /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : "";
  const parsed = Date.parse(raw);
  if (!Number.isFinite(parsed)) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PACIFIC,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(parsed));
}

function homeUpcomingEvents(events) {
  const today = pacificToday();
  return (events || [])
    .filter((event) => {
      if (!event || !event.start) return false;
      const start = pacificDay(event.start);
      if (!start) return false;
      const end = pacificDay(event.end) || start;
      return end >= today;
    })
    .sort((a, b) => String(a.start).localeCompare(String(b.start)) || String(a.title || "").localeCompare(String(b.title || "")));
}

function homeDateParts(event) {
  const raw = String(event.start);
  if (event.allDay || raw.indexOf("T") === -1) {
    const parts = dateOnly(raw).split("-").map(Number);
    return { mo: HOME_MONTHS[parts[1] - 1].toUpperCase(), dy: String(parts[2]) };
  }
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC,
    month: "short",
    day: "numeric",
  }).formatToParts(new Date(raw));
  const month = formatted.find((part) => part.type === "month");
  const day = formatted.find((part) => part.type === "day");
  return {
    mo: month ? month.value.replace(".", "").toUpperCase() : "",
    dy: day ? day.value : "",
  };
}

function homeKindLabel(kind) {
  const value = String(kind || "event").trim().toLowerCase();
  if (!value) return "Event";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatUpcomingSpan(start, end) {
  const s = dateOnly(start).split("-").map(Number);
  const e = dateOnly(end).split("-").map(Number);
  const open = HOME_MONTHS[s[1] - 1] + " " + s[2];
  if (s[0] === e[0] && s[1] === e[1]) return open + "\u2013" + e[2];
  if (s[0] === e[0]) return open + "\u2013" + HOME_MONTHS[e[1] - 1] + " " + e[2];
  return open + ", " + s[0] + "\u2013" + HOME_MONTHS[e[1] - 1] + " " + e[2] + ", " + e[0];
}

function homeMetaText(event) {
  const label = homeKindLabel(event.kind || eventKind(event));
  const startDay = dateOnly(event.start);
  const endDay = dateOnly(event.end);
  if (event.allDay && endDay && endDay !== startDay) return label + " \u00b7 " + formatUpcomingSpan(event.start, event.end);
  if (!event.allDay && String(event.start).indexOf("T") !== -1) {
    const clock = formatClock(event.start);
    if (clock && clock !== "Invalid Date") return label + " \u00b7 " + clock;
  }
  return label;
}

function homeTeamPill(team) {
  const pill = document.createElement("span");
  const key = String(team || "").toLowerCase();
  pill.className = "team-pill" + (key === "10u" || key === "11u" || key === "12u" ? " team-pill-" + key : "");
  pill.textContent = team || "";
  return pill;
}

function homeUpcomingItem(event) {
  const item = document.createElement("li");
  item.className = "upcoming-item";

  const when = homeDateParts(event);
  const badge = document.createElement("p");
  badge.className = "upcoming-date";
  const month = document.createElement("span");
  month.className = "mo";
  month.textContent = when.mo;
  const day = document.createElement("span");
  day.className = "dy";
  day.textContent = when.dy;
  badge.append(month, day);

  const copy = document.createElement("div");
  const meta = document.createElement("p");
  meta.className = "upcoming-meta";
  if (event.team) meta.append(homeTeamPill(event.team));
  const kind = document.createElement("span");
  kind.className = "kind-tag";
  kind.textContent = homeMetaText(event);
  meta.append(kind);

  const title = document.createElement("p");
  title.className = "upcoming-title";
  title.textContent = event.title || "";
  copy.append(meta, title);

  const place = displayLocation(event.location);
  if (place) {
    const sub = document.createElement("p");
    sub.className = "upcoming-sub";
    if (isLinkableLocation(event.location)) sub.append(mapsLink(event.location, place));
    else sub.textContent = place;
    copy.append(sub);
  }

  item.append(badge, copy);
  return item;
}

function leaderboardUpdatedLabel(value) {
  if (value == null || value === "") return "Pre-Season — Updating Once Games Begin";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (!match) return String(value);
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function leaderboardTeamClass(team) {
  const key = String(team || "").toLowerCase();
  if (key === "10u" || key === "11u" || key === "12u") return "team-pill team-pill-" + key;
  return "team-pill";
}

function leaderboardJersey(number) {
  const text = String(number == null ? "" : number).trim();
  if (!text) return "";
  return text.charAt(0) === "#" ? text : "#" + text;
}

function initLeaderboard() {
  const grid = document.querySelector("#leaderboard-grid");
  const tabs = document.querySelector("#leaderboard-tabs");
  const teams = document.querySelector("#leaderboard-teams");
  if (!grid || !tabs || !teams) return;

  const updated = document.querySelector("#leaderboard-updated");
  const note = document.querySelector("#leaderboard-note");
  const teamOptions = [
    { id: "all", label: "All Teams" },
    { id: "10U", label: "10U" },
    { id: "11U", label: "11U" },
    { id: "12U", label: "12U" },
  ];
  let data = null;
  let categoryId = "batting";
  let teamId = "all";

  function category() {
    const categories = data && Array.isArray(data.categories) ? data.categories : [];
    return categories.find((item) => item.id === categoryId) || categories[0] || null;
  }

  function visibleLeaders(stat) {
    const leaders = stat && Array.isArray(stat.leaders) ? stat.leaders.slice() : [];
    leaders.sort((a, b) => {
      const left = Number(a && a.rank);
      const right = Number(b && b.rank);
      if (Number.isFinite(left) && Number.isFinite(right)) return left - right;
      return 0;
    });
    if (teamId === "all") return leaders;
    return leaders.filter((entry) => entry && entry.team === teamId);
  }

  function emptyState(filtered) {
    const block = document.createElement("div");
    block.className = "leader-empty";
    const title = document.createElement("strong");
    const copy = document.createElement("p");
    if (filtered) {
      title.textContent = "No " + teamId + " leaders yet";
      copy.textContent = "This stat has club leaders on another team. Switch back to All Teams to see them.";
    } else {
      title.textContent = "Waiting for First Pitch";
      copy.textContent = "Leaders populate after Opening Day";
    }
    block.append(title, copy);
    return block;
  }

  function leaderRow(entry, index) {
    const rankValue = Number(entry && entry.rank);
    const rank = Number.isFinite(rankValue) ? rankValue : index + 1;
    const row = document.createElement("li");
    row.className = "leader-row" + (rank === 1 ? " is-first" : "");

    const badge = document.createElement("span");
    badge.className = "leader-rank";
    badge.textContent = String(rank);

    const who = document.createElement("div");
    who.className = "leader-who";
    const name = document.createElement("span");
    name.className = "leader-name";
    name.setAttribute("translate", "no");
    name.textContent = entry && entry.player ? String(entry.player) : "Player";
    const meta = document.createElement("span");
    meta.className = "leader-meta";
    const jersey = leaderboardJersey(entry && entry.number);
    if (jersey) {
      const number = document.createElement("span");
      number.className = "leader-number";
      number.textContent = jersey;
      meta.append(number);
    }
    if (entry && entry.team) {
      const pill = document.createElement("span");
      pill.className = leaderboardTeamClass(entry.team);
      pill.textContent = String(entry.team);
      meta.append(pill);
    }
    who.append(name);
    if (meta.childNodes.length) who.append(meta);

    const stat = document.createElement("span");
    stat.className = "leader-stat";
    const value = document.createElement("span");
    value.className = "leader-value";
    value.textContent = entry && entry.value != null && entry.value !== "" ? String(entry.value) : "—";
    stat.append(value);
    if (entry && entry.detail) {
      const detail = document.createElement("span");
      detail.className = "leader-detail";
      detail.textContent = String(entry.detail);
      stat.append(detail);
    }

    row.append(badge, who, stat);
    return row;
  }

  function renderCards() {
    const current = category();
    grid.replaceChildren();
    if (!current || !Array.isArray(current.stats)) {
      const error = document.createElement("p");
      error.className = "leaderboard-error";
      error.textContent = "The leaderboard could not be loaded. Refresh the page to try again.";
      grid.append(error);
      if (note) note.textContent = "";
      return;
    }
    if (note) note.textContent = current.shortNote || current.qualifyingNote || "";
    current.stats.forEach((stat) => {
      const card = document.createElement("article");
      card.className = "leader-card";
      const head = document.createElement("div");
      head.className = "leader-card-head";
      const abbr = document.createElement("span");
      abbr.className = "leader-abbr";
      abbr.textContent = stat.abbr || "";
      const title = document.createElement("h3");
      title.textContent = stat.name || "";
      head.append(abbr, title);
      card.append(head);

      const leaders = visibleLeaders(stat);
      const sourceCount = Array.isArray(stat.leaders) ? stat.leaders.length : 0;
      if (!leaders.length) {
        card.append(emptyState(sourceCount > 0));
      } else {
        const list = document.createElement("ol");
        list.className = "leader-list";
        leaders.forEach((entry, index) => list.append(leaderRow(entry, index)));
        card.append(list);
      }
      grid.append(card);
    });
  }

  function renderTabs() {
    tabs.replaceChildren();
    const categories = data.categories;
    categories.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "tab");
      button.id = "leaderboard-tab-" + item.id;
      button.setAttribute("aria-controls", "leaderboard-grid");
      button.setAttribute("aria-selected", item.id === categoryId ? "true" : "false");
      button.dataset.category = item.id;
      button.append(document.createTextNode(item.name || "Category"));
      const count = document.createElement("span");
      count.className = "leaderboard-count";
      const total = Array.isArray(item.stats) ? item.stats.length : 0;
      count.textContent = String(total);
      button.append(count);
      button.addEventListener("click", () => {
        categoryId = item.id;
        tabs.querySelectorAll("button").forEach((el) => {
          el.setAttribute("aria-selected", el === button ? "true" : "false");
        });
        renderCards();
      });
      if (index === 0 && !categories.some((entry) => entry.id === categoryId)) categoryId = item.id;
      tabs.append(button);
    });
  }

  function renderTeams() {
    teams.replaceChildren();
    teamOptions.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-pressed", option.id === teamId ? "true" : "false");
      button.dataset.team = option.id;
      button.textContent = option.label;
      button.addEventListener("click", () => {
        teamId = option.id;
        teams.querySelectorAll("button").forEach((el) => {
          el.setAttribute("aria-pressed", el === button ? "true" : "false");
        });
        renderCards();
      });
      teams.append(button);
    });
  }

  fetch("data/leaderboard.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("leaderboard");
      return response.json();
    })
    .then((json) => {
      data = json;
      if (!data || !Array.isArray(data.categories) || !data.categories.length) throw new Error("leaderboard");
      if (updated) updated.textContent = leaderboardUpdatedLabel(data.lastUpdated);
      if (!data.categories.some((item) => item.id === categoryId)) categoryId = data.categories[0].id;
      renderTabs();
      renderTeams();
      renderCards();
    })
    .catch(() => {
      grid.replaceChildren();
      const error = document.createElement("p");
      error.className = "leaderboard-error";
      error.textContent = "The leaderboard could not be loaded. Refresh the page to try again.";
      grid.append(error);
    });
}

function initHomeUpcoming(schedulePromise) {
  const list = document.querySelector("#home-upcoming-schedule");
  if (!list || !schedulePromise) return;
  schedulePromise.then((json) => {
    const events = json && Array.isArray(json.events) ? json.events : null;
    const upcoming = events ? homeUpcomingEvents(events).slice(0, 5) : [];
    list.replaceChildren();
    if (!events || upcoming.length === 0) {
      list.append(homeUpcomingEmpty());
      return;
    }
    upcoming.forEach((event) => list.append(homeUpcomingItem(event)));
  });
}

const LIVE_SCOREBOARDS = {
  "10U": {
    target: "#gc-schedule-widget-x545",
    widgetId: "9afa9f3a-b62f-4721-bf8b-bc659715bc29",
  },
  "11U": {
    target: "#gc-schedule-widget-wr8e",
    widgetId: "f8b2339c-e105-4c0f-a13e-4f44a9e363f0",
  },
  "12U": {
    target: "#gc-schedule-widget-9ay6",
    widgetId: "1606abab-5d67-4063-b66c-b4dfae10b221",
  },
};

function initLiveScoreboards() {
  const tablist = document.querySelector(".scoreboard-tabs");
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll("[role='tab']")];
  if (!tabs.length) return;

  const mounted = new Set();

  function mount(team) {
    const spec = LIVE_SCOREBOARDS[team];
    if (!spec || mounted.has(team)) return;
    const host = document.querySelector(spec.target);
    // GameChanger sizes the iframe at creation time. A panel that is still
    // hidden measures 0px tall, and the widget keeps that height.
    if (!host || host.closest("[hidden]")) return;
    const schedule = window.GC && window.GC.team && window.GC.team.schedule;
    if (!schedule || typeof schedule.init !== "function") return;
    mounted.add(team);
    void host.offsetWidth;
    schedule.init({
      target: spec.target,
      widgetId: spec.widgetId,
      maxVerticalGamesVisible: 4,
    });
    const iframe = host.querySelector("iframe");
    if (!iframe) return;
    iframe.addEventListener("load", () => {
      window.setTimeout(() => {
        if (host.closest("[hidden]")) return;
        if (iframe.getBoundingClientRect().height >= 40) return;
        if (host.dataset.gcRetried === "1") return;
        host.dataset.gcRetried = "1";
        mounted.delete(team);
        mount(team);
      }, 700);
    });
  }

  function select(tab, shouldFocus) {
    tabs.forEach((item) => {
      const on = item === tab;
      item.setAttribute("aria-selected", on ? "true" : "false");
      item.tabIndex = on ? 0 : -1;
      const panelId = item.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !on;
    });
    if (shouldFocus) tab.focus();
    mount(tab.getAttribute("data-scoreboard") || "");
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", (event) => {
      let next = -1;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });

  const current = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
  select(current, false);
}

initStorePreview();

ready(() => {
  initStorePreview();
  initNav();
  initStore();
  initCoiRequest();
  initContactForm();
  initPrint();
  initLightbox();
  initTrophyCase();
  initLiveScoreboards();
  const schedulePromise = loadScheduleJson();
  schedulePromise.then((json) => {
    if (json) applyRecords(json.teams);
  });
  initSchedule(schedulePromise);
  initRecords(schedulePromise);
  initHomeUpcoming(schedulePromise);
  initLeaderboard();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Tritons service worker failed to register.", error);
    });
  });
}

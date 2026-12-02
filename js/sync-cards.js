/* Profile details for the two synchronized catalogs. */
(function () {
  "use strict";

  const platforms = {
    Medium: {
      profile: "https://medium.com/@ferhattufekci",
      icon: "fa-medium-m",
    },
    GitHub: { profile: "https://github.com/ferhattufekci", icon: "fa-github" },
  };

  const icons = { unknown: "fa-question-circle", success: "fa-check-circle", failure: "fa-times-circle" };
  const words = {
    success: "Synced", failure: "Sync Failed", unknown: "Status Unknown", details: "Sync Details",
    updated: "Last Updated", unavailable: "Date Unavailable", now: "Just now",
    saved: "Showing previously saved content.", empty: "Content could not be retrieved.",
    article: { tr: "Turkish article", en: "English article" },
    Medium: "Latest Article", GitHub: "Last Updated Repository",
  };
  const dateFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul", day: "numeric", month: "short", year: "numeric",
  });
  const clockFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const ageFormat = new Intl.RelativeTimeFormat("en-GB", { numeric: "always" });

  function fmtDT(value) {
    if (!value) return "";
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    return dateFormat.format(date) + ", " + clockFormat.format(date);
  }

  function relTime(date) {
    const elapsed = Date.now() - (date?.getTime?.() ?? NaN);
    if (!Number.isFinite(elapsed)) return words.unavailable;
    if (elapsed < 0 || elapsed >= 7 * 86400000) return dateFormat.format(date);
    const minutes = Math.round(elapsed / 60000);
    if (!minutes) return words.now;
    if (minutes < 60) return ageFormat.format(-minutes, "minute");
    const hours = Math.round(minutes / 60);
    if (hours < 24) return ageFormat.format(-hours, "hour");
    return ageFormat.format(-Math.round(hours / 24), "day");
  }

  function publishedStatus(source, meta, records) {
    const attempt = meta?.lastAttempt;
    const completed = snapshotDate(attempt?.completedAt);
    const updated = snapshotDate(meta?.lastUpdated);
    if (!completed || !updated || completed < updated) return "unknown";
    const total = meta.counts?.total;
    if (!Number.isSafeInteger(total) || total < 0 || !Array.isArray(records) || records.length !== total) return "unknown";
    if (attempt.status === "failure") return "failure";
    if (attempt.status === "success" && (source === "Medium" || completed.getTime() === updated.getTime()) &&
        records.every(record => usableRecord(source, record))) return "success";
    return "unknown";
  }

  let articleLanguageFilter = "all";

  function updateArticleBadge(badge) {
    const language = badge.dataset.articleLanguage;
    badge.hidden = !language || language === articleLanguageFilter;
  }

  function renderDetails(card) {
    const source = card.dataset.platform;
    const status = card.dataset.status;
    const trigger = card.previousElementSibling;
    card.lang = trigger.lang = "en";
    const purpose = trigger.querySelector(".sync-badge-purpose");
    purpose.lang = "en";
    purpose.textContent = words.details;
    trigger.querySelector(".sync-badge-status").textContent = words[status];
    card.querySelector(".sync-card-sync-label").textContent = words.updated;
    card.querySelector(".sync-card-latest-label").textContent = words[source];
    const result = card.querySelector(".sync-card-result");
    result.hidden = status !== "failure";
    result.textContent = result.hidden ? "" : words[card.dataset.hasContent === "true" ? "saved" : "empty"];
    const time = trigger.querySelector("time[data-ts]");
    const clock = card.querySelector(".sync-card-clock");
    clock.textContent = time ? fmtDT(new Date(Number(time.dataset.ts))) : clock.dataset.fallback || words.unavailable;
    if (time) time.textContent = relTime(new Date(Number(time.dataset.ts)));
  }

  function httpsUrl(value) {
    if (!value || typeof value !== "string") return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function usableRecord(source, record) {
    const title = source === "Medium" ? record?.title : record?.name;
    return typeof title === "string" && title.trim() && Boolean(httpsUrl(record.link || record.url || record.html_url));
  }

  function latestRecord(source, records) {
    const medium = source === "Medium";
    let latest = null;
    for (const record of Array.isArray(records) ? records : []) {
      if (!usableRecord(source, record)) continue;
      const date = medium ? record.pubDate || record.date : record.pushed_at || record.updatedAt || record.updated_at;
      const timestamp = Date.parse(date);
      const title = medium ? record.title : record.name;
      if (!Number.isFinite(timestamp)) continue;
      if (latest && latest.timestamp >= timestamp) continue;
      const url = httpsUrl(record.link || record.url || record.html_url);
      latest = { timestamp, title, url, lang: medium && record.lang, cover: medium && httpsUrl(record.thumbnail) };
    }
    return latest;
  }

  function populate(card, id, source, clock, records, metadata) {
    const platform = platforms[source];
    card.id = id + "-tooltip";
    card.dataset.platform = source;
    card.querySelector(".sync-card-icon").classList.add(platform.icon);
    card.querySelector(".sync-card-profile").href = platform.profile;
    const clockNode = card.querySelector(".sync-card-clock");
    if (clock) clockNode.dataset.fallback = clock;
    const description = card.querySelector(".sync-card-sync");
    description.id = id + "-sync";
    const trigger = card.previousElementSibling;
    trigger.querySelector(".sync-badge-source").textContent = source;
    card.dataset.status = publishedStatus(source, metadata, records);
    trigger.querySelector(".sync-badge-icon").classList.add(icons[card.dataset.status]);
    trigger.setAttribute("aria-controls", card.id);
    trigger.setAttribute("aria-describedby", description.id);
    const latest = latestRecord(source, records);
    card.dataset.hasContent = String(Array.isArray(records) && records.some(record => usableRecord(source, record)));
    if (card.dataset.status === "failure") {
      const result = card.querySelector(".sync-card-result");
      result.id = id + "-result";
      trigger.setAttribute("aria-describedby", result.id + " " + description.id);
    }
    renderDetails(card);
    if (!latest) return;
    const link = card.querySelector(".sync-card-entry");
    link.href = latest.url;
    link.querySelector(".sync-card-title").textContent = latest.title;
    if (latest.lang === "tr" || latest.lang === "en") {
      const badge = card.querySelector(".sync-card-language");
      badge.querySelector('[aria-hidden="true"]').textContent = latest.lang.toUpperCase();
      badge.dataset.articleLanguage = latest.lang;
      badge.querySelector(".sr-only").textContent = words.article[latest.lang];
      updateArticleBadge(badge);
      link.lang = latest.lang;
      link.setAttribute("hreflang", latest.lang);
    }
    if (source === "GitHub") {
      const folder = link.querySelector(".repo-folder");
      folder.hidden = false;
      link.addEventListener("click", () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (const layer of folder.children) {
          layer.animate([
            { transform: "var(--open)", offset: 0.35 },
            { transform: "var(--open)", offset: 0.55 },
          ], { duration: 420, easing: "ease-out" });
        }
      });
    }
    if (latest.cover) {
      const image = new Image(54, 40);
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove(), { once: true });
      image.src = latest.cover;
      link.prepend(image);
    }
    card.querySelector(".sync-card-latest").hidden = false;
  }

  // Validate UTC dates before comparing attempt times or formatting the clock.
  function snapshotDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) return null;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 19) === value.slice(0, 19) ? date : null;
  }

  window.PortfolioSyncCards = {
    fmtDT, relTime, snapshotDate,
    populate,
    setBlogLanguage(value) {
      articleLanguageFilter = value === "tr" || value === "en" ? value : "all";
      document.querySelectorAll('.sync-card[data-platform="Medium"] .sync-card-language').forEach(updateArticleBadge);
    },
  };
})();

/* Profile details for the two synchronized catalogs. */
(function () {
  "use strict";

  const platforms = {
    Medium: {
      profile: "https://medium.com/@ferhattufekci",
      icon: "fa-medium-m",
      success: { tr: "Yazı listesi doğrulandı.", en: "The article list was verified." },
      failure: { tr: "Yazı listesi güncellenemedi.", en: "The article list could not be updated." },
      sync: { tr: "Yazı listesinin son güncellemesi", en: "Article list last updated" },
      latest: { tr: "Son Yazı", en: "Latest Article" },
    },
    GitHub: {
      profile: "https://github.com/ferhattufekci",
      icon: "fa-github",
      success: { en: "The project list was updated." },
      failure: { en: "The project list could not be updated." },
      sync: { tr: "Proje listesinin son güncellemesi", en: "Project list last updated" },
      latest: { tr: "Son Repo", en: "Latest Repo" },
    },
  };

  const states = {
    unknown: { label: "Unknown", icon: "fa-question-circle" },
    success: { label: "Synced", icon: "fa-check-circle" },
    failure: { label: "Sync failed", icon: "fa-times-circle" },
  };
  const unknownMessage = { en: "The result of the last update is unknown.", tr: "Son güncellemenin sonucu bilinmiyor." };

  function publishedStatus(source, meta, records) {
    const attempt = meta?.lastAttempt;
    const completed = snapshotDate(attempt?.completedAt);
    const updated = snapshotDate(meta?.lastUpdated);
    if (!completed || !updated || completed < updated) return "unknown";
    if (attempt.status === "failure") return "failure";
    if (attempt.status === "success" && (source === "Medium" || completed.getTime() === updated.getTime()) &&
        Array.isArray(records) && records.length === meta.counts?.total) return "success";
    return "unknown";
  }

  let blogLanguage = "all";

  function localize(card) {
    const source = card.dataset.platform;
    let lang = "en";
    if (source === "Medium") {
      const browserLanguage = /^tr(?:-|$)/i.test(navigator.language) ? "tr" : "en";
      lang = blogLanguage === "all" ? browserLanguage : blogLanguage;
    }
    const platform = platforms[source];
    card.lang = lang;
    card.querySelector(".sync-card-sync-label").textContent = platform.sync[lang];
    card.querySelector(".sync-card-latest-label").textContent = platform.latest[lang];
    const trigger = card.previousElementSibling;
    const purpose = trigger.querySelector(".sync-badge-purpose");
    purpose.lang = lang;
    purpose.textContent = lang === "tr" ? "senkronizasyon bilgisi" : "sync information";
    const message = platform[card.dataset.status] || unknownMessage;
    card.querySelector(".sync-card-result").textContent = message[lang];
    if (!card.querySelector(".sync-card-clock").hasAttribute("data-available")) {
      card.querySelector(".sync-card-clock").textContent = lang === "tr" ? "Tarih yok" : "Date unavailable";
    }
  }

  function refreshBlogLanguage() {
    document.querySelectorAll('.sync-card[data-platform="Medium"]').forEach(localize);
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

  function latestRecord(source, records) {
    const medium = source === "Medium";
    let latest = null;
    for (const record of records || []) {
      if (!record) continue;
      const date = medium ? record.pubDate || record.date : record.pushed_at || record.updatedAt || record.updated_at;
      const timestamp = Date.parse(date);
      const title = medium ? record.title : record.name;
      if (!Number.isFinite(timestamp) || typeof title !== "string" || !title.trim()) continue;
      if (latest && latest.timestamp >= timestamp) continue;
      const url = httpsUrl(record.link || record.url || record.html_url);
      if (url) latest = { timestamp, title, url, lang: medium && record.lang, cover: medium && httpsUrl(record.thumbnail) };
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
    if (clock) {
      clockNode.setAttribute("data-available", "");
      clockNode.textContent = clock;
    }
    const description = card.querySelector(".sync-card-sync");
    description.id = id + "-sync";
    const trigger = card.previousElementSibling;
    trigger.querySelector(".sync-badge-source").textContent = source;
    card.dataset.status = publishedStatus(source, metadata, records);
    const status = states[card.dataset.status];
    trigger.querySelector(".sync-badge-status").textContent = status.label;
    trigger.querySelector(".sync-badge-icon").classList.add(status.icon);
    trigger.setAttribute("aria-controls", card.id);
    trigger.setAttribute("aria-describedby", description.id);
    localize(card);

    const latest = latestRecord(source, records);
    if (!latest) return;
    const link = card.querySelector(".sync-card-entry");
    link.href = latest.url;
    link.querySelector(".sync-card-title").textContent = latest.title;
    if (latest.lang === "tr" || latest.lang === "en") {
      const badge = card.querySelector(".sync-card-language");
      badge.querySelector('[aria-hidden="true"]').textContent = latest.lang.toUpperCase();
      badge.querySelector(".sr-only").textContent = latest.lang === "tr" ? "Türkçe yazı" : "English article";
      badge.lang = latest.lang;
      badge.hidden = false;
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
    snapshotDate,
    populate,
    setBlogLanguage(value) {
      blogLanguage = value;
      refreshBlogLanguage();
    },
  };
  window.addEventListener("languagechange", refreshBlogLanguage);
})();

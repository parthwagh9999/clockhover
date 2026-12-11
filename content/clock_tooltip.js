// ClockHover — DST-Accurate Selection Time Zone Converter
(() => {
  if (window.__clockHoverInjected) return;
  window.__clockHoverInjected = true;

  const IANA_ZONES = {
    PT: "America/Los_Angeles",
    ET: "America/New_York",
    CT: "America/Chicago",
    MT: "America/Denver",
    UK: "Europe/London",
    EU: "Europe/Berlin"
  };

  const FIXED_OFFSETS = {
    UTC: 0, GMT: 0, WET: 0, BST: 60, CET: 60, CEST: 120,
    EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360,
    PST: -480, PDT: -420,
    IST: 330, JST: 540, KST: 540, SGT: 480, HKT: 480,
    BRT: -180, NZST: 720, NZDT: 780, AEST: 600, AEDT: 660
  };

  let hostEl = null;
  function clear() {
    hostEl?.remove();
    hostEl = null;
  }

  function getZoneParts(date, timeZone) {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const map = {};
    for (const p of fmt.formatToParts(date)) {
      if (p.type !== "literal") map[p.type] = Number(p.value);
    }
    if (map.hour === 24) map.hour = 0;
    return map;
  }

  function zonedWallTimeToUtcMs(iana, y, m, d, h, min) {
    let utcGuess = Date.UTC(y, m - 1, d, h, min, 0, 0);
    for (let i = 0; i < 2; i++) {
      const p = getZoneParts(new Date(utcGuess), iana);
      const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0, 0);
      const wanted = Date.UTC(y, m - 1, d, h, min, 0, 0);
      const diff = asUtc - utcGuess;
      utcGuess = wanted - diff;
    }
    return utcGuess;
  }

  function parseUtcOffsetToken(tok) {
    const m = tok.match(/^(?:UTC|GMT)\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$/i);
    if (!m) return null;
    const sign = m[1] === "-" ? -1 : 1;
    const hrs = parseInt(m[2], 10);
    const mins = parseInt(m[3] || "0", 10);
    if (hrs > 14 || mins > 59) return null;
    return sign * (hrs * 60 + mins);
  }

  function parseTime(raw) {
    const s = raw.trim().replace(/\s+/g, " ");
    if (s.length < 4 || s.length > 36) return null;

    const m = s.match(
      /^(\d{1,2})(?:(?::|h)(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*((?:UTC|GMT)\s*[+-]\s*\d{1,2}(?::?\d{2})?|UTC|GMT|WET|BST|CET|CEST|EST|EDT|CST|CDT|MST|MDT|PST|PDT|PT|ET|CT|MT|UK|EU|IST|JST|KST|SGT|HKT|BRT|NZST|NZDT|AEST|AEDT)$/i
    );
    if (!m) return null;

    let h = parseInt(m[1], 10);
    const min = parseInt(m[2] || "0", 10);
    const apRaw = (m[3] || "").replace(/\./g, "").toLowerCase();
    const tzRaw = m[4].trim().toUpperCase();

    // Reject invalid 12h clock times like "15:00 PM" or "0:30 AM"
    if (apRaw) {
      if (h < 1 || h > 12) return null;
      if (apRaw === "pm" && h < 12) h += 12;
      if (apRaw === "am" && h === 12) h = 0;
    } else if (h > 23) {
      return null;
    }
    if (min > 59) return null;

    const now = new Date();
    let utcMs = null;

    if (IANA_ZONES[tzRaw]) {
      const iana = IANA_ZONES[tzRaw];
      const srcToday = getZoneParts(now, iana);
      utcMs = zonedWallTimeToUtcMs(iana, srcToday.year, srcToday.month, srcToday.day, h, min);
    } else {
      let offsetMin = FIXED_OFFSETS[tzRaw];
      if (offsetMin === undefined) {
        offsetMin = parseUtcOffsetToken(tzRaw);
      }
      if (offsetMin === null || offsetMin === undefined) return null;
      const srcNow = new Date(now.getTime() + offsetMin * 60000);
      utcMs = Date.UTC(
        srcNow.getUTCFullYear(),
        srcNow.getUTCMonth(),
        srcNow.getUTCDate(),
        h,
        min,
        0,
        0
      ) - offsetMin * 60000;
    }

    const target = new Date(utcMs);
    const localStr = target.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const tgtDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
    const dayDiff = Math.round((tgtDay - nowDay) / 86400000);
    const dayTag = dayDiff === 1 ? " (Tomorrow)" : dayDiff === -1 ? " (Yesterday)" : "";
    return { src: s, local: localStr + dayTag };
  }

  document.addEventListener("mouseup", (e) => {
    if (e.target.closest?.("#clockhover-host")) return;
    const sel = window.getSelection()?.toString() || "";
    const conv = parseTime(sel);
    if (!conv) {
      clear();
      return;
    }
    clear();

    hostEl = document.createElement("div");
    hostEl.id = "clockhover-host";
    const sh = hostEl.attachShadow({ mode: "open" });
    const left = Math.max(12, Math.min(e.clientX - 70, window.innerWidth - 280));
    const top = Math.max(12, e.clientY - 48);

    const style = document.createElement("style");
    style.textContent = `.tip{position:fixed;left:${left}px;top:${top}px;z-index:2147483647;background:#0F172A;color:#F8FAFC;` +
      `font:700 12.5px -apple-system,BlinkMacSystemFont,sans-serif;padding:6px 10px 6px 12px;border-radius:9999px;` +
      `box-shadow:0 12px 28px rgba(0,0,0,0.32);display:flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,0.12);}` +
      `.copy{display:flex;align-items:center;gap:6px;cursor:pointer;}` +
      `.loc{color:#38BDF8;}` +
      `.close{background:transparent;border:none;color:#94A3B8;font-size:15px;line-height:1;cursor:pointer;padding:0 2px;}` +
      `.close:hover{color:#F8FAFC;}`;

    const tip = document.createElement("div");
    tip.className = "tip";

    const copyArea = document.createElement("div");
    copyArea.className = "copy";
    copyArea.title = "Click to copy local time";

    const srcSpan = document.createElement("span");
    srcSpan.textContent = `${conv.src} →`;
    const locSpan = document.createElement("span");
    locSpan.className = "loc";
    const outText = `${conv.local} Local`;
    locSpan.textContent = outText;
    copyArea.append(srcSpan, locSpan);

    copyArea.addEventListener("click", () => {
      navigator.clipboard?.writeText(outText).catch(() => {});
      srcSpan.textContent = "Copied";
      locSpan.textContent = `${conv.local} ✓`;
      setTimeout(clear, 900);
    });

    const closeBtn = document.createElement("button");
    closeBtn.className = "close";
    closeBtn.type = "button";
    closeBtn.title = "Close";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      clear();
    });

    tip.append(copyArea, closeBtn);
    sh.append(style, tip);
    document.documentElement.appendChild(hostEl);
  });

  document.addEventListener("mousedown", (e) => {
    if (hostEl && !e.target.closest?.("#clockhover-host")) clear();
  });
})();

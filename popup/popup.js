const $ = (id) => document.getElementById(id);

const LOCAL_IANA = Intl.DateTimeFormat().resolvedOptions().timeZone;
const DEF_CITIES = [
  { label: "Local (You)", iana: LOCAL_IANA },
  { label: "San Francisco", iana: "America/Los_Angeles" },
  { label: "New York", iana: "America/New_York" },
  { label: "London", iana: "Europe/London" },
  { label: "Mumbai / IST", iana: "Asia/Kolkata" },
  { label: "Tokyo", iana: "Asia/Tokyo" }
];

const ALL_CITIES = [
  ["UTC", "UTC (Coordinated Universal Time)"],
  ["America/Los_Angeles", "San Francisco (PT)"],
  ["America/Denver", "Denver (MT)"],
  ["America/Chicago", "Chicago (CT)"],
  ["America/New_York", "New York (ET)"],
  ["America/Toronto", "Toronto (ET)"],
  ["America/Mexico_City", "Mexico City (CST)"],
  ["America/Sao_Paulo", "São Paulo (BRT)"],
  ["Europe/London", "London (UK / BST)"],
  ["Europe/Dublin", "Dublin (IST / GMT)"],
  ["Europe/Paris", "Paris (CET / CEST)"],
  ["Europe/Berlin", "Berlin (CET / CEST)"],
  ["Europe/Zurich", "Zurich (CET / CEST)"],
  ["Europe/Warsaw", "Warsaw (CET / CEST)"],
  ["Europe/Istanbul", "Istanbul (TRT)"],
  ["Africa/Johannesburg", "Johannesburg (SAST)"],
  ["Asia/Dubai", "Dubai (GST)"],
  ["Asia/Kolkata", "Mumbai / Delhi (IST)"],
  ["Asia/Bangkok", "Bangkok (ICT)"],
  ["Asia/Singapore", "Singapore (SGT)"],
  ["Asia/Hong_Kong", "Hong Kong (HKT)"],
  ["Asia/Shanghai", "Shanghai / Beijing (CST)"],
  ["Asia/Seoul", "Seoul (KST)"],
  ["Asia/Tokyo", "Tokyo (JST)"],
  ["Australia/Sydney", "Sydney (AEST / AEDT)"],
  ["Pacific/Auckland", "Auckland (NZST / NZDT)"]
];

let cities = [...DEF_CITIES];
let snapClean = false;

function toast(m) {
  const t = $("toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1500);
}

function getRefDate() {
  const offsetHrs = parseFloat($("scrub").value) || 0;
  let ms = Date.now() + offsetHrs * 3600000;
  if (snapClean) {
    const step = 30 * 60000;
    ms = Math.round(ms / step) * step;
  }
  return { ref: new Date(ms), offsetHrs };
}

function getYmdInZone(date, iana) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: iana,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  return Date.UTC(map.year, map.month - 1, map.day);
}

function getDayShiftTag(ref, cityIana) {
  const localDay = getYmdInZone(ref, LOCAL_IANA);
  const cityDay = getYmdInZone(ref, cityIana);
  const diff = Math.round((cityDay - localDay) / 86400000);
  if (diff >= 1) return ` +${diff}d`;
  if (diff <= -1) return ` ${diff}d`;
  return "";
}

function populateCityPicker(filter = "") {
  const q = filter.trim().toLowerCase();
  const picker = $("cityPicker");
  picker.textContent = "";
  const matched = ALL_CITIES.filter(([iana, label]) =>
    !q || iana.toLowerCase().includes(q) || label.toLowerCase().includes(q)
  );
  if (!matched.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No matching cities";
    picker.appendChild(opt);
    return;
  }
  for (const [iana, label] of matched) {
    const opt = document.createElement("option");
    opt.value = `${iana}|${label.split(" (")[0]}`;
    opt.textContent = label;
    picker.appendChild(opt);
  }
}

function render() {
  const { ref, offsetHrs } = getRefDate();
  if (offsetHrs === 0 && !snapClean) $("scrubLbl").textContent = "Live Now";
  else if (offsetHrs === 0 && snapClean) $("scrubLbl").textContent = "Snap :00/:30";
  else $("scrubLbl").textContent = `${offsetHrs > 0 ? "+" : ""}${offsetHrs}h${snapClean ? " · Snap" : ""}`;

  $("snapBtn").classList.toggle("btn-primary", snapClean);

  const box = $("cityList");
  box.textContent = "";
  cities.forEach((c, idx) => {
    const timeStr = new Intl.DateTimeFormat([], { timeZone: c.iana, hour: "2-digit", minute: "2-digit" }).format(ref);
    let hr24 = Number(new Intl.DateTimeFormat("en-US", { timeZone: c.iana, hour: "numeric", hour12: false }).format(ref));
    if (hr24 === 24) hr24 = 0;
    const awake = hr24 >= 9 && hr24 < 18;
    const shiftTag = idx === 0 ? "" : getDayShiftTag(ref, c.iana);

    const row = document.createElement("div");
    row.className = "list-item";

    const left = document.createElement("span");
    left.className = "truncate";
    left.textContent = `${awake ? "☀️" : "🌙"} `;
    const strong = document.createElement("strong");
    strong.textContent = c.label;
    left.appendChild(strong);

    const right = document.createElement("div");
    right.className = "row";
    right.style.gap = "4px";

    if (shiftTag) {
      const dayPill = document.createElement("span");
      dayPill.className = "pill muted tabular";
      dayPill.style.padding = "2px 6px";
      dayPill.style.fontSize = "10.5px";
      dayPill.textContent = shiftTag.trim();
      right.appendChild(dayPill);
    }

    const pill = document.createElement("span");
    pill.className = `pill ${awake ? "accent" : "muted"} tabular`;
    pill.textContent = timeStr;
    right.appendChild(pill);

    if (idx > 0) {
      const rm = document.createElement("button");
      rm.className = "btn btn-ghost";
      rm.textContent = "×";
      rm.style.padding = "1px 6px";
      rm.addEventListener("click", async () => {
        cities = cities.filter((_, i) => i !== idx);
        await chrome.storage.local.set({ chCities: cities });
        render();
      });
      right.appendChild(rm);
    }
    row.append(left, right);
    box.appendChild(row);
  });
}

populateCityPicker();

$("citySearch").addEventListener("input", (e) => populateCityPicker(e.target.value));
$("scrub").addEventListener("input", render);

$("snapBtn").addEventListener("click", () => {
  snapClean = !snapClean;
  render();
});

$("resetScrubBtn").addEventListener("click", () => {
  $("scrub").value = "0";
  snapClean = false;
  render();
  toast("Scrubber reset to Now (0m)");
});

$("resetCitiesBtn").addEventListener("click", async () => {
  cities = [...DEF_CITIES];
  await chrome.storage.local.set({ chCities: cities });
  render();
  toast("Restored default cities");
});

$("addCityBtn").addEventListener("click", async () => {
  const val = $("cityPicker").value;
  if (!val) return;
  const [iana, label] = val.split("|");
  if (cities.some((c) => c.iana === iana)) return toast(`${label} already pinned`);
  cities.push({ label, iana });
  render();
  toast(`Pinned ${label}`);
  await chrome.storage.local.set({ chCities: cities });
});

$("copyBtn").addEventListener("click", async () => {
  const { ref } = getRefDate();
  const summary = cities.map((c, idx) => {
    const t = new Intl.DateTimeFormat([], { timeZone: c.iana, hour: "2-digit", minute: "2-digit" }).format(ref);
    const shift = idx === 0 ? "" : getDayShiftTag(ref, c.iana);
    return `${c.label}: ${t}${shift}`;
  }).join(" · ");
  await navigator.clipboard.writeText(summary);
  toast("Copied multi-zone times!");
});

chrome.storage.local.get("chCities", ({ chCities }) => {
  if (Array.isArray(chCities) && chCities.length) cities = chCities;
  render();
});

// Key comes from ?key= on first load, then lives in sessionStorage so refreshes keep working.
// Caveat: the key stays in browser history via the URL; no-referrer meta prevents it leaking
// to CDN requests - PreYem
const params = new URLSearchParams(location.search);
if (params.get("key")) sessionStorage.setItem("logViewKey", params.get("key"));
const key = sessionStorage.getItem("logViewKey") || "";
document.getElementById("jsonLink").href = `/latest-requests?key=${encodeURIComponent(key)}`;

let charts = {};
let currentRange = "24h";
let lastEntries = [];
let sortKey = "timestamp";
let sortDir = -1;

const RANGE_DAYS = { "7d": 7, "30d": 30, "90d": 90 };

// Summary language code -> English display name. The backend only logs the code
// for non-English summaries, so an absent code means the default English one - PreYem
const LANG_NAMES = {
  en: "English", fr: "French", es: "Spanish", de: "German", it: "Italian",
  pt: "Portuguese", nl: "Dutch", ar: "Arabic", hi: "Hindi", ja: "Japanese", ko: "Korean",
};
function langLabel(code) {
  if (!code) return "English";
  return LANG_NAMES[code] ?? code;
}

async function fetchJson(url) {
  // Key is passed as a query param on every request, not via a header - PreYem
  const res = await fetch(`${url}?key=${encodeURIComponent(key)}`);
  if (!res.ok) throw new Error(res.status === 403 ? "Forbidden - pass ?key=... in the URL" : `HTTP ${res.status}`);
  return res.json();
}

async function refresh() {
  const [stats, latest] = await Promise.all([fetchJson("/summary-logs/data"), fetchJson("/latest-requests")]);
  lastEntries = latest.entries;
  renderKpis(stats);
  renderUsage(lastEntries);
  renderChart("statusChart", "doughnut", pieData(stats.byStatus), true);
  renderChart("providerChart", "doughnut", pieData(stats.byProvider), true);
  renderValues("statusValues", stats.byStatus);
  renderValues("providerValues", stats.byProvider);
  fillTable("subTable", stats.topSubreddits);
  fillTable("ipTable", stats.topIps);
  fillTable("browserTable", stats.topUserAgents);
  renderLogHeading(stats);
  renderLog(lastEntries);
}

function sortValue(e, key) {
  switch (key) {
    case "timestamp":
      return e.timestamp;
    case "status":
      return e.status;
    case "provider":
      return e.provider ?? "";
    case "wordCount":
      return e.post?.wordCount ?? 0;
    case "subreddit":
      return e.post?.subreddit ?? "";
    case "title":
      return e.post?.title ?? "";
    default:
      return 0;
  }
}

function sortedEntries(entries) {
  const copy = [...entries];
  copy.sort((a, b) => {
    const va = sortValue(a, sortKey);
    const vb = sortValue(b, sortKey);
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * sortDir;
    return String(va).localeCompare(String(vb)) * sortDir;
  });
  return copy;
}

function renderKpis(stats) {
  const kpis = [
    ["Entries", `${stats.count} / ${stats.maxEntries}`],
    ["Total words", stats.totalWords],
    ["Avg words", stats.avgWords],
    ["Max words", stats.maxWords],
    ["First entry", stats.firstTimestamp ? fmtDate(stats.firstTimestamp) : "-"],
    ["Last entry", stats.lastTimestamp ? fmtDate(stats.lastTimestamp) : "-"],
  ];
  document.getElementById("kpis").innerHTML = kpis
    .map(([label, value]) => `<div class="kpi">
      <div class="kpi-value">${value}</div>
      <div class="kpi-label">${label}</div>
    </div>`)
    .join("");
}

function renderLogHeading(stats) {
  const heading = stats.count >= stats.maxEntries ? `Latest requests (max cap: ${stats.maxEntries})` : `Latest requests (${stats.count})`;
  document.getElementById("logHeading").textContent = heading;
}

// BUG FIX: the server's byHourStatus is keyed by hour ONLY, so it aggregates
// every entry in the whole 500-cap ring buffer regardless of date - "last 24h"
// then showed hour totals from days/weeks ago. Buckets are now rebuilt from
// the raw entries (full timestamps) filtered to the selected window, so every
// range only counts requests that actually fall inside it - PreYem
function renderUsage(entries) {
  const labels = [];
  const okValues = [];
  const failedValues = [];
  const now = Date.now();
  const isOk = (e) => e.status < 400;
  if (currentRange === "24h") {
    // Rolling 24h window, bucketed by UTC hour (matches the "(UTC)" heading).
    // Only entries inside [now - 24h, now] are counted.
    const windowStart = now - 24 * 3600 * 1000;
    const bucket = new Map();
    for (const e of entries) {
      const t = Date.parse(e.timestamp);
      if (!Number.isFinite(t) || t < windowStart || t > now) continue;
      const hour = String(new Date(t).getUTCHours()).padStart(2, "0");
      const b = bucket.get(hour) ?? { ok: 0, failed: 0 };
      if (isOk(e)) b.ok++;
      else b.failed++;
      bucket.set(hour, b);
    }
    for (let i = 23; i >= 0; i--) {
      const hour = String(new Date(now - i * 3600 * 1000).getUTCHours()).padStart(2, "0");
      labels.push(`${hour}:00`);
      okValues.push(bucket.get(hour)?.ok ?? 0);
      failedValues.push(bucket.get(hour)?.failed ?? 0);
    }
    document.getElementById("rangeLabel").textContent = "last 24h (per hour)";
  } else {
    // Calendar-day buckets (UTC); only the last N UTC dates are looked up, so
    // older days in the log can never leak into the chart.
    const days = RANGE_DAYS[currentRange];
    const bucket = new Map();
    for (const e of entries) {
      const day = e.timestamp.slice(0, 10);
      const b = bucket.get(day) ?? { ok: 0, failed: 0 };
      if (isOk(e)) b.ok++;
      else b.failed++;
      bucket.set(day, b);
    }
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now - i * 24 * 3600 * 1000).toISOString().slice(0, 10);
      // Chart labels render day-first (DD-MM-YYYY); the bucket lookup still keys
      // on the ISO date - PreYem
      labels.push(date.split("-").reverse().join("-"));
      okValues.push(bucket.get(date)?.ok ?? 0);
      failedValues.push(bucket.get(date)?.failed ?? 0);
    }
    document.getElementById("rangeLabel").textContent = `last ${days} days (per day)`;
  }
  renderChart("usageChart", "bar", {
    labels,
    datasets: [
      { label: "Success", data: okValues, backgroundColor: "#4f8cff", borderRadius: 4 },
      { label: "Failed", data: failedValues, backgroundColor: "#e06c75", borderRadius: 4 },
    ],
  });
}

function renderValues(id, counts) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  document.getElementById(id).innerHTML = entries.length
    ? entries
        .map(([name, count]) => `<li><span>${escape(name)}</span><span>${count}</span></li>`)
        .join("")
    : '<li class="empty">No data</li>';
}

function renderLog(entries) {
  const tbody = document.getElementById("logTable");
  const rows = sortedEntries(entries);
  tbody.innerHTML = rows.length
    ? rows
        .map(
          (e, i) => `<tr>
    <td class="count">${i + 1}</td>
    <td>${fmtTime(e.timestamp)}</td>
    <td><span class="status-pill ${statusClass(e.status)}">${e.status}</span></td>
    <td>${providerTag(e.provider)}</td>
    <td class="word-count">${e.post?.wordCount ?? 0}</td>
    <td>${subredditCell(e.post?.subreddit)}</td>
    <td>${titleCell(e)}</td>
    <td>${escape(e.country ?? "\u2014")}</td>
    <td>${langLabel(e.language)}</td>
  </tr>`,
        )
        .join("")
    : '<tr><td class="empty" colspan="9">No data</td></tr>';
}

function pieData(obj) {
  const labels = Object.keys(obj);
  return {
    labels,
    datasets: [
      {
        data: Object.values(obj),
        backgroundColor: labels.map((label) => (label === "200" ? "#3fb984" : label === "none" ? "#5c6a7e" : PIE_COLORS[labels.indexOf(label) % PIE_COLORS.length])),
        borderColor: "rgba(7, 11, 20, 0.9)",
        borderWidth: 2,
      },
    ],
  };
}

const PIE_COLORS = ["#4f8cff", "#e06c75", "#f0b866", "#8e7cf0", "#3fb984", "#5ca8d8"];

const CHART_FONT = { family: "'Inter', system-ui, sans-serif", size: 12 };

function renderChart(id, type, data, isPie) {
  if (charts[id]) charts[id].destroy();
  const stackedBar = !isPie;
  charts[id] = new Chart(document.getElementById(id), {
    type,
    data,
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: isPie ? { position: "bottom", labels: { color: "#7c8aa0", font: CHART_FONT, padding: 12 } } : { labels: { color: "#7c8aa0", font: CHART_FONT } },
        datalabels: stackedBar
          ? {
              anchor: "center",
              align: "center",
              color: "#fff",
              font: { weight: "bold" },
              formatter: (value) => (value > 0 ? value : ""),
            }
          : { display: false },
      },
      scales: isPie
        ? {}
        : {
            x: { stacked: true, grid: { color: "rgba(148, 163, 184, 0.08)" }, ticks: { color: "#7c8aa0", font: CHART_FONT } },
            y: {
              stacked: true,
              beginAtZero: true,
              ticks: { precision: 0, color: "#7c8aa0", font: CHART_FONT },
              grid: { color: "rgba(148, 163, 184, 0.08)" },
            },
          },
    },
  });
}

function fillTable(id, rows) {
  const tbody = document.querySelector(`#${id}`);
  const linkSubreddits = id === "subTable";
  // Top IPs leads with "Country of origin" (resolved offline by the backend via
  // geoip-lite), then IP, then the request count - PreYem
  const withCountry = id === "ipTable";
  tbody.innerHTML = rows.length
    ? rows
        .map((r) =>
          withCountry
            ? `<tr><td>${escape(r.country ?? "")}</td><td>${escape(r.name)}</td><td class="count">${r.count}</td></tr>`
            : `<tr><td>${linkSubreddits ? subredditCell(r.name) : escape(r.name)}</td><td class="count">${r.count}</td></tr>`,
        )
        .join("")
    : `<tr><td class="empty" colspan="${withCountry ? 3 : 2}">No data</td></tr>`;
}

function statusClass(status) {
  return status === 200 ? "ok" : status >= 400 ? "bad" : "";
}
function providerTag(provider) {
  if (!provider) return "&mdash;";
  return `<span class="provider-tag">${escape(provider)}</span>`;
}
// Only link when the stored URL is a real https reddit post - PreYem
function safeUrl(url) {
  if (typeof url !== "string") return null;
  try {
    const u = new URL(url);
    if (u.protocol === "https:" && /^([\w-]+\.)?reddit\.com$/.test(u.host)) return u.href;
  } catch {}
  return null;
}
function titleCell(e) {
  const title = escape(e.post?.title || "-");
  const url = safeUrl(e.post?.postUrl);
  if (!url) return title;
  return `<a class="post-link" href="${escape(url)}" target="_blank" rel="noopener">${title}</a>`;
}
// Subreddit links are derived from the name itself (r/Name), no extra entry needed - PreYem
function subredditCell(name) {
  if (!name) return "&mdash;";
  const safe = /^r\/[\w-]+$/.test(name) ? `https://www.reddit.com/${name}/` : null;
  const label = escape(name);
  return safe
    ? `<a class="post-link" href="${escape(safe)}" target="_blank" rel="noopener">${label}</a>`
    : label;
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtTime(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())} - ${MONTHS[d.getMonth()]} - ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString();
}
function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

document.getElementById("refreshBtn").addEventListener("click", () => refresh().catch((e) => console.error(e)));
document.getElementById("clearBtn").addEventListener("click", async () => {
  if (!confirm("Clear the request log?")) return;
  try {
    const res = await fetch(`/summary-logs?key=${encodeURIComponent(key)}`, { method: "DELETE" });
    if (!res.ok) throw new Error(res.status === 403 ? "Forbidden - pass ?key=... in the URL" : `HTTP ${res.status}`);
    await refresh();
  } catch (e) {
    console.error(e);
  }
});
// Swap the whole log from a JSON file uploaded in the browser (Render's free
// tier has no filesystem access, so this replaces the manual data/ edit) - PreYem
document.getElementById("uploadInput").addEventListener("change", async (event) => {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file) return;
  if (!confirm(`Replace the entire request log with "${file.name}"?`)) {
    input.value = "";
    return;
  }
  try {
    const text = await file.text();
    const res = await fetch(`/summary-logs/upload?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: text,
    });
    if (!res.ok) throw new Error(res.status === 403 ? "Forbidden - pass ?key=... in the URL" : `HTTP ${res.status}`);
    const data = await res.json();
    await refresh();
    alert(`Request log replaced (${data.count} entries).`);
  } catch (e) {
    alert(`Upload failed: ${e.message}`);
  } finally {
    input.value = "";
  }
});
document.querySelectorAll(".range-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".range-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentRange = btn.dataset.range;
    renderUsage(lastEntries);
  });
});

document.querySelectorAll(".sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sortColumn = btn.dataset.sort;
    if (sortColumn === sortKey) sortDir *= -1;
    else {
      sortKey = sortColumn;
      sortDir = -1;
    }
    document.querySelectorAll(".sort-btn").forEach((b) => b.parentElement.classList.remove("sorted"));
    btn.parentElement.classList.add("sorted");
    renderLog(lastEntries);
  });
});

// Manual refresh only, as requested - PreYem
document.querySelector(`.sort-btn[data-sort="timestamp"]`).parentElement.classList.add("sorted");
refresh().catch((e) => console.error(e));

/* LeadQ site: shared logic.
   One pricing config drives every price on every page, in local currency (never an FX conversion).
   Each feature below only runs when its markup is on the page. */

/* ===== pricing config ===== */
/* The monthly pools. The same in every market since 2026-12-17 (founder), trimmed 2026-12-21 to 1,000 / 3,000 /
   6,000 in North America and the UAE alike. Mirrors the pools in leadq-app/api/_lib/limits.ts,
   which is what actually grants them.
   Since the pricing switch of 2026-12-17 a credit is about 1 cent ("cut a digit"): every pool,
   pack and rate is a tenth of what it was, so a month buys the same work. Later the same day the
   founder set Growth to 4,000 and Pro to 8,000, in every market; trimmed again on 2026-12-21. */
const CREDITS = { starter: 1000, growth: 3000, pro: 6000 };
// Mirrors the app's own rates, lq_credit_rate() in credit-rates.sql, which is
// the one place a rate is set. A thread is metered once per customer per UTC day (shown with ~,
// since a long thread can run into a second day), only texts you SEND cost anything, email is
// free, voice is 8 a minute on a standard voice and 10 on a premium one (Pro), and the WhatsApp
// reply is the conversation (Meta bills the WABA).
const CREDIT_RATES = { conv: 8, smsOut: 2, smsIn: 0, wa: "included", voiceMin: 8, voiceMinPremium: 10, email: 0 };
// Repriced 2026-12-21 (founder): every pack costs at least Growth's per-credit rate, so a top-up
// never beats upgrading. The credits each pack grants live in the app (api/stripe/checkout.ts).
const PACK_CREDITS = { small: 500, standard: 1000, large: 2500, bulk: 5000 };

/* naOnly: the app provisions phone numbers, SMS and voice in the US and Canada only
   (leadq-app/index.html, naMarket/smsOffered/voiceOffered), so everything that needs a
   number is hidden everywhere else rather than sold and then blocked in the app.

   hasVoice is separate from hasSMS and from naOnly on purpose. The UAE does not permit AI voice
   agents on its telecom network at all, so this is not "we have not built it there yet" -- it is
   a product that must not be advertised to that visitor. Every voice element on every page is
   tagged data-needs-voice and disappears, including the nav link, rather than being left as a
   dead end someone clicks.

   credits/seats: the plan CONTENTS, which now differ by market. They are mirrored from
   leadq-app/api/_lib/limits.ts, which is what actually grants them, and test/claims.test.mjs
   fails if the two drift.

   addons.workspace: another business on its own Pro plan, for Pro owners (founder, 2026-11-07).
   What leadq-app charges is EXTRA_WS_PRICES in api/_lib/prices.ts, and the app's
   test/extra-workspace.test.mjs fails if this disagrees.

   channels: what the comparison table prints. North America since 2026-12-17 (founder): Starter
   2 messaging channels with a number for texting, Growth and Pro all 7 (the six messaging
   channels and the phone line), as NA in leadq-app/api/_lib/limits.ts grants.

   tiers / yearly: North America moved on 2026-12-17 to Starter $49 / $69 CAD, Growth $149 / $199,
   Pro $259 / $349, and yearly Pro $2,590 / $3,490 (leadq-app api/_lib/prices.ts). The UAE moved the
   same day to three plans, Starter AED 179, Growth AED 549, Pro AED 949, monthly only.

   yearly / addonsYearly: what a YEAR costs (founder, 2026-11-30). Growth and Pro only, two months
   free (ten times the monthly price); Starter and the UAE have none, and a market without `yearly` gets no Monthly / Yearly
   switch. Extras on a yearly plan are billed yearly at twelve months; the extra business stays
   monthly. What leadq-app charges is ANNUAL_PRICES in api/_lib/prices.ts. */
const MARKETS = {
  US:  { label: "United States", cur: "$",   code: "USD", pos: "pre",  per: "/mo", hasSMS: true,  hasVoice: true,  waFirst: false, naOnly: true,
         plans: ["starter","growth","pro"],
         credits: { starter: 1000, growth: 3000, pro: 6000 },
         seats:   { starter: 1, growth: 3, pro: 10 },
         channels:{ starter: "2", growth: "All", pro: "All" },
         creditsNote: "So Growth's 3,000 credits is around 375 AI conversations or 375 minutes of calls, or any mix of texts, calls and email. WhatsApp's own conversation fees are billed by Meta, on your WhatsApp Business account.",
         tiers: { starter: 49,  growth: 149, pro: 259 },
         yearly: { growth: 1490, pro: 2590 },
         addons: { number: 8,    seat: 15, a2p: 99, workspace: 199 },
         addonsYearly: { number: 96, seat: 180 },
         packs: { small: 35, standard: 59, large: 139, bulk: 249 } },
  CA:  { label: "Canada",        cur: "$",   code: "CAD", pos: "pre",  per: "/mo", hasSMS: true,  hasVoice: true,  waFirst: false, naOnly: true,
         plans: ["starter","growth","pro"],
         credits: { starter: 1000, growth: 3000, pro: 6000 },
         seats:   { starter: 1, growth: 3, pro: 10 },
         channels:{ starter: "2", growth: "All", pro: "All" },
         creditsNote: "So Growth's 3,000 credits is around 375 AI conversations or 375 minutes of calls, or any mix of texts, calls and email. WhatsApp's own conversation fees are billed by Meta, on your WhatsApp Business account.",
         tiers: { starter: 69,  growth: 199, pro: 349 },
         yearly: { growth: 1990, pro: 3490 },
         addons: { number: 10,   seat: 19, a2p: null, workspace: 269 },
         addonsYearly: { number: 120, seat: 228 },
         packs: { small: 49, standard: 79, large: 189, bulk: 339 } },
  /* UAE, revised 2026-12-17 (founder): the same three plans as North America, priced in AED.
     Starter 1 seat and 2 messaging channels, Growth 3 seats and every channel, Pro 10 seats,
     every channel and the Pro extras; the same pools as North America. Still no SMS and no
     voice: a UAE workspace is WhatsApp-first, and AI voice agents are not permitted on UAE
     networks. (Until then the UAE sold two tiers, Starter AED 549 and Pro AED 999, on smaller
     pools.) Mirrors AE_POOLS in leadq-app/api/_lib/limits.ts. */
  UAE: { label: "UAE",           cur: "AED", code: "",    pos: "post", per: "/mo", hasSMS: false, hasVoice: false, waFirst: true,  naOnly: false,
         plans: ["starter","growth","pro"],
         credits: { starter: 1000, growth: 3000, pro: 6000 },
         seats:   { starter: 1, growth: 3, pro: 10 },
         channels:{ starter: "2", growth: "All", pro: "All" },
         creditsNote: "So Growth's 3,000 credits is around 375 AI conversations a month. WhatsApp's own conversation fees are billed by Meta, on your WhatsApp Business account.",
         tiers: { starter: 179, growth: 549, pro: 949 },
         addons: { number: null, seat: 55, a2p: null, workspace: 729 },
         packs: { small: 129, standard: 219, large: 509, bulk: 919 } },
};

const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const num = (n) => Number(n).toLocaleString("en-US");

/* null means "not offered in this market": callers hide the row instead of printing a placeholder.
   US and Canadian dollars both print "$", so a dollar price carries its code ("$79 CAD");
   AED names itself. amount() is the bare figure, for the big number on a plan card, whose
   code sits beside it in [data-code]. The app uses the same convention. */
const amount = (m, n) => {
  if (n == null) return null;
  return m.pos === "pre" ? `${m.cur}${num(n)}` : `${num(n)} ${m.cur}`;
};
const money = (m, n) => {
  const a = amount(m, n);
  return a == null ? null : a + (m.code ? " " + m.code : "");
};

let MKT = "US";

function detectMarket() {
  try {
    const q = (new URLSearchParams(location.search).get("market") || "").toUpperCase();
    if (MARKETS[q]) return q;
  } catch (e) {}
  /* A page may declare the market it was WRITTEN for, which then outranks the visitor's own
     timezone. The distributor page is written for the UAE and has to read the same whether it
     is opened in Dubai or shown to the distributor from Toronto; detecting Canada there would
     put Canadian dollars on a page that has no prices and a voice link on a page for a country
     that does not allow voice. ?market= still wins, so any page can be checked in any market. */
  try {
    const declared = (document.documentElement.dataset.market || "").toUpperCase();
    if (MARKETS[declared]) return declared;
  } catch (e) {}
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/Dubai|Abu_Dhabi/.test(tz)) return "UAE";
    if (/Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit/.test(tz)) return "CA";
  } catch (e) {}
  return "US";
}

/* fade the old value out, slide the new one in 6px */
function swapText(el, v, animate) {
  if (el.textContent === v) return;
  if (!animate || REDUCED) { el.textContent = v; return; }
  el.classList.add("swap", "out");
  setTimeout(() => {
    el.textContent = v;
    el.classList.remove("out");
    el.classList.add("in");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("in")));
  }, 180);
}

/* Monthly or yearly, from the pricing page's switch. Every other page only ever shows Monthly,
   and so does a market with no yearly prices, whatever the switch was left on. */
let CYCLE = "monthly";

/* The plan prices and add-ons, for the market AND the cycle, so the switch can redraw them
   without re-running the rest of the market. */
function applyPrices(animate) {
  const m = MARKETS[MKT];
  const yr = CYCLE === "yearly" && !!m.yearly;
  /* A yearly plan is shown by the month, rounded DOWN to whole units, with what it bills a year
     under it. Starter has no yearly price, so it keeps its monthly one and says so. */
  $$("[data-price]").forEach((el) => {
    const y = yr && m.yearly[el.dataset.price];
    swapText(el, amount(m, y ? Math.floor(y / 12) : m.tiers[el.dataset.price]), animate);
  });
  $$("[data-billed]").forEach((el) => {
    el.hidden = !yr;
    if (!yr) return;
    const y = m.yearly[el.dataset.billed];
    el.textContent = y ? `Billed ${money(m, y)} yearly` : "Billed monthly";
  });
  /* Extras on a yearly plan bill yearly; the extra business is its own monthly Pro plan. */
  const addonYr = (k) => (yr && m.addonsYearly && m.addonsYearly[k]) || null;
  $$("[data-addon]").forEach((el) => {
    const k = el.dataset.addon;
    const v = m.addons[k];
    const row = el.closest("tr");
    if (row) row.hidden = v == null;
    if (v == null) return;
    const y = addonYr(k);
    const suffix = k === "a2p" ? " once" : y ? "/yr" : m.per;
    swapText(el, money(m, y || v) + suffix, animate);
  });
  $$("[data-addon-cycle]").forEach((el) => { el.textContent = addonYr(el.dataset.addonCycle) ? "Yearly" : "Monthly"; });
  $$("[data-monthly-only]").forEach((el) => { el.hidden = yr; });
  $$("[data-cycle-switch]").forEach((el) => { el.hidden = !m.yearly; });
  $$("[data-cycle]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.cycle === (yr ? "yearly" : "monthly"))); });
  /* The plan picked here reaches the app as ?plan=, with the cycle wherever yearly is sold: the
     app opens its plans on Yearly unless told cycle=monthly. */
  $$(".plan[data-plan] a[href*='plan=']").forEach((a) => {
    const base = a.getAttribute("href").replace(/&cycle=(annual|monthly)/g, "");
    const sold = !!(m.yearly && m.yearly[a.closest(".plan").dataset.plan]);
    a.setAttribute("href", sold ? base + (yr ? "&cycle=annual" : "&cycle=monthly") : base);
  });
}

function initCycle() {
  /* The pricing page opens on Yearly (founder, 2026-11-30). Only where the switch is: every other
     page shows monthly prices with no "billed yearly" line under them. A market with no yearly
     prices (the UAE) still shows monthly, since applyPrices checks the market too. */
  if ($$("[data-cycle-switch]").length) { CYCLE = "yearly"; applyPrices(false); }
  $$("[data-cycle]").forEach((b) => b.addEventListener("click", () => {
    if (CYCLE === b.dataset.cycle) return;
    CYCLE = b.dataset.cycle;
    applyPrices(true);
  }));
}

function applyMarket(animate) {
  const m = MARKETS[MKT];
  applyPrices(animate);
  $$("[data-code]").forEach((el) => { el.textContent = m.code; });
  $$("[data-price-sentence]").forEach((el) => {
    el.textContent = `Plans start at ${money(m, m.tiers[el.dataset.priceSentence])} a month. No receptionist hours to cover.`;
  });
  $$("[data-pack]").forEach((el) => swapText(el, money(m, m.packs[el.dataset.pack]), animate));
  $$("[data-needs-sms]").forEach((el) => { el.hidden = !m.hasSMS; });
  /* Pro includes the A2P fee, so its card says so wherever there is a fee to include. */
  $$("[data-needs-a2p]").forEach((el) => { el.hidden = m.addons.a2p == null; });
  /* Voice is hidden where it is not legal to offer, not merely where it is unavailable. That
     includes the nav link, so there is no route to voice.html at all from a UAE visit. */
  $$("[data-needs-voice]").forEach((el) => { el.hidden = !m.hasVoice; });
  $$("[data-na-only]").forEach((el) => { el.hidden = !m.naOnly; });
  /* The inverse: lines that only make sense in a WhatsApp-first market, such as a channel list
     with no SMS or phone line in it. Written into the page already hidden so
     the no-JS and first-paint view is North America, which is the majority. */
  $$("[data-wa-only]").forEach((el) => { el.hidden = !m.waFirst; });
  /* How many channels the tour's screenshot shows as connected. The SMS and Voice rows are
     hidden in a WhatsApp-first market, so a hard-coded "5 connected" would sit above three
     rows and make the product shot contradict itself. */
  const chanN = m.hasSMS ? 5 : 3;
  $$("[data-chan-count]").forEach((el) => { el.textContent = chanN + " connected"; });
  /* Plan contents, wherever they are shown: the cards and the comparison table both use
     data-cell="<plan>.<field>", so one market entry drives every figure on the page. */
  $$("[data-cell]").forEach((el) => {
    const [plan, field] = String(el.dataset.cell).split(".");
    const table = field === "credits" ? m.credits : field === "seats" ? m.seats : m.channels;
    const v = table && table[plan];
    if (v == null) return;
    /* data-unit means the element owns the whole phrase, so the market can change 3 to 1
       without leaving "1 channels" behind. */
    const unit = el.dataset.unit;
    const text = field === "credits" ? Number(v).toLocaleString("en-US")
      : unit ? `${v} ${unit}${String(v) === "1" ? "" : "s"}`
      : String(v);
    swapText(el, text, animate);
  });
  const sold = m.plans || ["starter", "growth", "pro"];
  $$("[data-plan]").forEach((el) => { el.hidden = !sold.includes(el.dataset.plan); });
  $$(".plans").forEach((el) => { el.dataset.count = String(sold.length); });
  /* What each tier is CALLED here. Every market uses the plan keys' own names today; planNames
     is kept so a market can rename a tier without the card heading or "Everything in X"
     assuming the key. */
  const names = m.planNames || {};
  const label = (k) => names[k] || (k.charAt(0).toUpperCase() + k.slice(1));
  $$("[data-plan-name]").forEach((el) => { el.textContent = label(el.dataset.planName); });
  /* The tier directly BELOW Pro, not the cheapest one: in North America that is Growth, and in
     a two-plan market it is the entry tier. sold[0] read "Starter" on the US page, which is a
     tier Pro does not build on. */
  $$("[data-plus]").forEach((el) => { el.textContent = `Everything in ${label(sold[sold.length - 2])}, plus:`; });
  // A two-plan market has no plan to recommend over the other: the entry tier is not an upsell.
  $$(".plan .flag").forEach((el) => { el.hidden = sold.length < 3; });
  $$("[data-credits-note]").forEach((el) => { el.textContent = m.creditsNote; });
  $$("[data-growth-channels]").forEach((el) => {
    el.textContent = m.hasSMS ? "WhatsApp, SMS and web chat" : "WhatsApp and web chat";
  });
  $$("[data-cur]").forEach((el) => { el.textContent = m.cur; });
  document.dispatchEvent(new CustomEvent("leadq:market", { detail: MKT }));
}

function initMarket() {
  MKT = detectMarket();
  applyMarket(false);
}

/* ===== get the app =====
   Which phone this is, so the strip is one button that names it, and the menu's link
   goes straight to app.leadq.co/get. A computer keeps the code and both rows. An iPad calls itself a
   Mac, so it is told apart by its touch screen. */
function initGetApp() {
  const u = navigator.userAgent || "", ipad = /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const phone = /iPhone|iPod/.test(u) || ipad ? "iphone" : /Android/.test(u) ? "android" : "";
  if (!phone) return;
  document.documentElement.classList.add("is-phone");
  const label = $("[data-get-btn] span");
  if (label) label.textContent = "Get LeadQ for " + (ipad ? "iPad" : phone === "iphone" ? "iPhone" : "Android");
  $$("[data-get-link]").forEach((a) => { a.href = "https://app.leadq.co/get"; });
}

/* ===== nav ===== */
function initNav() {
  const btn = $(".nav-menu"), sheet = $(".nav-sheet");
  if (!btn || !sheet) return;
  const set = (open) => { sheet.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(sheet.hidden));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-pill")) set(false); });
}

/* ===== Baxter web chat =====
   The widget (chat.leadqmail.co/w.js) has no public open() API. It renders its launcher in an open
   shadow root on a fixed host <div>. We find that launcher and click it. The dock only appears once
   the launcher is found, so the page never shows a button that can't open the chat, and it sits
   beside the widget's own bubble rather than adding a second one. */
function findChatLauncher() {
  for (const host of document.body.children) {
    const root = host.shadowRoot;
    if (!root) continue;
    const b = root.querySelector('button[aria-label="Open chat"], button.b');
    if (b) return { host, button: b };
  }
  return null;
}

function initChat() {
  const dock = $(".dock");
  const openers = $$("[data-open-chat]");
  let chat = null;

  const isOpen = () => chat && chat.button.getAttribute("aria-expanded") === "true";
  const retireDock = () => {
    if (!dock) return;
    dock.hidden = true;
    try { sessionStorage.setItem("leadq-dock", "1"); } catch (e) {}
  };

  const open = () => {
    if (!chat) chat = findChatLauncher();
    if (!chat) return false;
    if (!isOpen()) chat.button.click(); // the launcher toggles, so never click it closed
    retireDock();
    return true;
  };

  openers.forEach((b) => b.addEventListener("click", (e) => {
    if (open()) e.preventDefault(); // otherwise follow the fallback href
  }));

  /* "Book a demo call": open the chat and ask Baxter for the call, which books it on LeadQ's
     calendar. The ask goes in as the widget's own chip (data-chips names it), so it reads exactly
     as if the visitor had tapped it. A visitor who has already chatted has no chips left, so then
     the same words go through the chat's own form. Without the chat at all, the link's mailto
     still works. */
  const SETUP_ASK = "Book a demo call";
  const askForCall = (tries = 0) => {
    const root = chat && chat.host.shadowRoot;
    if (!root) return;
    const chip = [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === SETUP_ASK);
    if (chip) { chip.click(); return; }
    if (tries < 8) { setTimeout(() => askForCall(tries + 1), 250); return; } // chips appear just after the greeting
    const form = root.querySelector("form");
    const box = form && form.querySelector("textarea, input[type=text], input:not([type])");
    if (!box) return;
    box.value = SETUP_ASK;
    box.dispatchEvent(new Event("input", { bubbles: true }));
    if (form.requestSubmit) form.requestSubmit(); else box.focus();
  };
  $$("[data-setup-call]").forEach((b) => b.addEventListener("click", (e) => {
    if (!open()) return; // no chat on this page yet: follow the mailto
    e.preventDefault();
    const menu = $(".nav-menu");
    if (b.closest(".nav-sheet") && menu && menu.getAttribute("aria-expanded") === "true") menu.click();
    askForCall();
  }));
  if (dock) $(".dock-btn", dock).addEventListener("click", open);

  let tries = 0;
  const poll = setInterval(() => {
    chat = findChatLauncher();
    if (chat) {
      clearInterval(poll);
      // leadq.co/?book=1 (a closed demo's "Book a free setup call" button, 2026-12-20): open the
      // chat and ask for the call, as the page's own Book buttons do.
      if (new URLSearchParams(location.search).has("book") && open()) askForCall();
      if (dock) {
        let dismissed = false;
        try { dismissed = sessionStorage.getItem("leadq-dock") === "1"; } catch (e) {}
        if (!dismissed && !isOpen()) dock.hidden = false;
        // once the chat opens by any route (launcher, auto-open, our buttons) the dock steps aside
        new MutationObserver(() => { if (isOpen()) retireDock(); })
          .observe(chat.button, { attributes: true, attributeFilter: ["aria-expanded"] });
      }
    } else if (++tries > 40) {
      clearInterval(poll);
    }
  }, 250);
}

/* ===== home: the film =====
   A native <dialog>, so Escape, the focus trap and the backdrop are the browser's own. Without
   <dialog> (or with JS off) we never touch the buttons and they follow their href, which is why
   every [data-video] button still carries one. */
function initVideo() {
  const dlg = $(".vmodal");
  const openers = $$("[data-video]");
  if (!dlg || !openers.length || typeof dlg.showModal !== "function") return;
  const video = $(".vmodal-v", dlg);

  openers.forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    dlg.showModal();
    // the click is the gesture, so this plays with sound; if a browser blocks it anyway the
    // controls are right there
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }));

  $(".vmodal-x", dlg).addEventListener("click", () => dlg.close());
  // the dialog box is exactly the video, so a click reported on the dialog itself is the backdrop
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  // closed by any route, including Escape: stop the sound and rewind for the next viewer
  dlg.addEventListener("close", () => { video.pause(); video.currentTime = 0; });
}

/* ===== demo library (ae.html) =====
   One player for every [data-demo] on the page: the hero's "See it work" and each card in #demos.
   The playlist is the page order, so "Next" walks the films the way the grid lists them. With JS
   off (or no <dialog>), each card keeps its href and simply opens the film itself. */
/* ===== demo films on phones: a sideways catalogue =====
   Below 560px each .demo-grid scrolls sideways (styles.css). The card nearest the middle stays at
   full size; its neighbours scale down, turn slightly and slide in toward it, so one film is in
   view and the previous and next sit collapsed beside it. Wider screens get the plain grid. */
function initDemoRails() {
  const rails = $$(".demo-grid");
  if (!rails.length || !window.matchMedia) return;
  const mq = matchMedia("(max-width: 560px)");
  rails.forEach((rail) => {
    const items = [...rail.children];
    let raf = 0;
    const paint = () => {
      raf = 0;
      if (!mq.matches) { items.forEach((it) => { it.style.transform = ""; it.style.opacity = ""; it.style.zIndex = ""; it.style.removeProperty("--d"); }); return; }
      const r = rail.getBoundingClientRect(), cx = r.left + r.width / 2;
      items.forEach((it) => {
        const b = it.getBoundingClientRect();
        const d = (b.left + b.width / 2 - cx) / b.width, a = Math.min(Math.abs(d), 1), sg = Math.sign(d);
        const s = 1 - 0.2 * a, tx = -sg * a * b.width * 0.3, ry = REDUCED ? 0 : -sg * a * 24;
        it.style.transform = `translateX(${tx.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(3)})`;
        it.style.opacity = (1 - 0.45 * a).toFixed(3);
        it.style.zIndex = String(10 - Math.round(a * 5));
        it.style.setProperty("--d", a.toFixed(3));
      });
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(paint); };
    rail.addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    if (mq.addEventListener) mq.addEventListener("change", req);
    paint();
  });
}

function initDemos() {
  const dlg = $(".dmodal");
  const openers = $$("[data-demo]");
  if (!dlg || !openers.length || typeof dlg.showModal !== "function") return;
  const video = $(".dmodal-v", dlg);
  const kick = $(".dmodal-k", dlg), title = $(".dmodal-t", dlg);
  const next = $(".dmodal-next", dlg), nextT = $(".dmodal-nt", dlg);

  const list = [];
  openers.forEach((o) => {
    const d = o.dataset;
    if (!list.some((x) => x.src === d.demo)) list.push({ src: d.demo, poster: d.poster, kicker: d.kicker, title: d.title });
  });
  let at = 0;
  const play = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
  const load = (i) => {
    at = i;
    const d = list[i], n = list[i + 1];
    video.poster = d.poster || "";
    video.src = d.src;
    kick.textContent = d.kicker || "";
    title.textContent = d.title || "";
    next.hidden = !n;
    if (n) nextT.textContent = n.title;
  };

  openers.forEach((o) => o.addEventListener("click", (e) => {
    e.preventDefault();
    load(Math.max(0, list.findIndex((x) => x.src === o.dataset.demo)));
    dlg.showModal();
    // the click is the gesture, so this plays with sound; if it is blocked the controls are there
    play();
  }));
  next.addEventListener("click", () => { load(at + 1); play(); });
  // at the end of a film, put the next one under the viewer's hand rather than auto-playing it
  video.addEventListener("ended", () => { if (!next.hidden) next.focus(); });

  $(".dmodal-x", dlg).addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  // closed by any route, including Escape: stop the sound and drop the download
  dlg.addEventListener("close", () => { video.pause(); video.removeAttribute("src"); video.load(); });
}

/* ===== the feature films: a fading peek that opens on click =====
   Once JS runs, styles.css shows only the top edge of the row, fading out, and the peek button
   lies over it. With JS off the row is shown in full and the button (hidden in the markup) never
   appears. The films under the fade are inert until revealed, so Tab never lands on a hidden one. */
function initFilmsMore() {
  $$(".films-peek").forEach((b) => {
    const inner = document.getElementById(b.getAttribute("aria-controls"));
    const box = b.parentElement;
    if (!inner || !box) return;
    const rows = $$(".demo-grid", inner);
    rows.forEach((r) => { r.inert = true; });
    b.hidden = false;
    b.addEventListener("click", () => {
      const done = () => { inner.classList.remove("anim"); inner.style.maxHeight = ""; };
      inner.style.maxHeight = inner.offsetHeight + "px";
      inner.classList.add("anim");
      box.classList.add("open");
      b.hidden = true;
      b.setAttribute("aria-expanded", "true");
      // the phone rail places its cards from measured positions, so let it measure again
      rows.forEach((r) => { r.inert = false; r.dispatchEvent(new Event("scroll")); });
      const first = $("a", inner);
      if (first) first.focus({ preventScroll: true });
      if (REDUCED) { done(); return; }
      void inner.offsetHeight;
      inner.style.maxHeight = inner.scrollHeight + "px";
      inner.addEventListener("transitionend", done, { once: true });
      setTimeout(done, 800);
    });
  });
}

/* ===== voice chips: each plays that voice's real one-line sample from the app =====
   One sample at a time. Pressing the playing chip again stops it. */
function initVoiceSamples() {
  const chips = $$("[data-voice]");
  if (!chips.length) return;
  let audio = null, on = null;
  const stop = () => {
    if (audio) { audio.pause(); audio = null; }
    if (on) on.setAttribute("aria-pressed", "false");
    on = null;
  };
  chips.forEach((b) => b.addEventListener("click", () => {
    const same = on === b;
    stop();
    if (same) return;
    const a = new Audio(b.dataset.voice);
    audio = a; on = b;
    b.setAttribute("aria-pressed", "true");
    a.addEventListener("ended", () => { if (audio === a) stop(); });
    const p = a.play();
    if (p && p.catch) p.catch(() => { if (audio === a) stop(); });
  }));
}

/* ===== visibility helpers ===== */
const io = (cb, opts) => ("IntersectionObserver" in window ? new IntersectionObserver(cb, opts) : null);

/* adds .in once an element scrolls into view */
function initReveal() {
  const els = $$(".orbit");
  const obs = io((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
  }), { threshold: 0.3 });
  els.forEach((el) => (obs ? obs.observe(el) : el.classList.add("in")));
}

/* pause CSS loops and JS loops while off-screen */
function watchLive(el, onChange) {
  const obs = io((entries) => entries.forEach((e) => {
    el.classList.toggle("paused", !e.isIntersecting);
    if (onChange) onChange(e.isIntersecting);
  }), { threshold: 0.05 });
  if (obs) obs.observe(el); else if (onChange) onChange(true);
}

function initLiveZones() {
  $$("[data-live]").forEach((el) => watchLive(el));
}

/* ===== home: live phone ===== */
function initLiveChat() {
  const chat = $(".live-chat");
  if (!chat) return;
  const items = Array.from(chat.children);
  if (REDUCED) { items.forEach((el) => { if (!el.classList.contains("ap-typing")) el.classList.add("show"); }); return; }

  const delays = { in: 900, out: 500, booked: 700 };
  let timers = [], visible = false, running = false;
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  function run() {
    clear();
    running = true;
    items.forEach((el) => el.classList.remove("show"));
    let t = 500;
    items.forEach((el) => {
      if (el.classList.contains("ap-typing")) {
        at(t, () => el.classList.add("show")); t += 1300;
        at(t, () => el.classList.remove("show"));
      } else {
        t += el.classList.contains("ap-booked") ? delays.booked : el.classList.contains("out") ? delays.out : delays.in;
        at(t, () => el.classList.add("show"));
      }
    });
    at(t + 3800, () => { if (visible) run(); else running = false; });
  }
  watchLive(chat.closest(".stage") || chat, (v) => { visible = v; if (v && !running) run(); });
}

/* phone tilts toward the cursor, max 8 degrees */
function initTilt() {
  const stage = $(".stage"), tilt = $(".stage-tilt");
  if (!stage || !tilt || REDUCED || !window.matchMedia("(pointer:fine)").matches) return;
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg)`;
  });
  stage.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
}

/* ===== home: calendar that fills itself ===== */
const FILL = [
  { t: "3:00", ap: "PM", name: "Leo Grant", sub: "Checkup, booked by Baxter", stat: "Just booked" },
  { t: "11:15", ap: "AM", name: "Ana Silva", sub: "Whitening, Dr. Rivera", stat: "Just booked" },
  { t: "9:45", ap: "AM", name: "Omar Haddad", sub: "New patient, Sarah", stat: "Just booked" },
  { t: "1:30", ap: "PM", name: "Grace Liu", sub: "Cleaning, Dr. Rivera", stat: "Just booked" },
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
const apptInner = (a) =>
  `<span class="ap-appt-time"><span class="ap-appt-t">${esc(a.t)}</span><span class="ap-appt-ap">${esc(a.ap)}</span></span>` +
  `<span class="ap-appt-mid"><span class="ap-appt-nm">${esc(a.name)}</span><span class="ap-appt-sub">${esc(a.sub)}</span>` +
  `<span class="ap-appt-stat"><span class="d"></span>${esc(a.stat || "Booked")}</span></span>`;

function initFill() {
  const slot = $("[data-fill]");
  if (!slot) return;
  let i = 0, timer = null;
  const tick = () => {
    slot.innerHTML = apptInner(FILL[i % FILL.length]);
    slot.classList.remove("is-new");
    void slot.offsetWidth;
    slot.classList.add("is-new");
    i++;
  };
  tick();
  if (REDUCED) return;
  watchLive(slot.closest(".phone") || slot, (v) => {
    clearInterval(timer);
    if (v) timer = setInterval(tick, 6000);
  });
}

/* ===== aria-pressed groups (voice chips, visual selection only) ===== */
function initPressGroups() {
  $$("[data-press-group]").forEach((g) => {
    const bs = $$("button", g);
    bs.forEach((b) => b.addEventListener("click", () => bs.forEach((o) => o.setAttribute("aria-pressed", String(o === b)))));
  });
}

/* voice picker in the phone cycles its selection */
function initVoiceCycle() {
  const tiles = $$("[data-voice-cycle] .ap-vtile");
  if (!tiles.length || REDUCED) return;
  let i = 0, timer = null;
  watchLive(tiles[0].closest(".phone"), (v) => {
    clearInterval(timer);
    if (v) timer = setInterval(() => { i = (i + 1) % tiles.length; tiles.forEach((t, j) => t.classList.toggle("sel", j === i)); }, 1600);
  });
}

/* ===== use cases: industry switch ===== */
const INDUSTRIES = {
  dental: { c: "#2dd4bf", pill: "Dental and clinics", h: "Built for how clinics actually work.",
    p: "It answers every call, books the chair, and reminds them the day before. Even while you're with a patient.",
    img: "dental", alt: "A patient in a modern dental clinic",
    s: [["10:00", "AM", "Marcus Bell", "Consultation, Sarah", "Booked, reminder sent"], ["2:30", "PM", "Jane Doe", "Cleaning, Dr. Rivera", "Booked"], ["4:00", "PM", "Priya Nair", "New patient, Dr. Rivera", "Booked"]] },
  salon: { c: "#f27eb4", pill: "Salons", h: "Built for how salons actually work.",
    p: "It replies to every call and text, books the seat, and confirms the day before. Even mid-cut.",
    img: "salon", alt: "A stylist working in a hair salon",
    s: [["11:00", "AM", "Chloe Tan", "Balayage, Mia", "Booked, reminder sent"], ["1:30", "PM", "Aria West", "Cut and color, Jordan", "Booked"], ["3:00", "PM", "Sam Cole", "Men's cut, Riley", "Booked"]] },
  home: { c: "#f5a524", pill: "Home services", h: "Built for how trades actually work.",
    p: "It picks up every call, books the visit, and captures the job details. Even while you're on a roof.",
    img: "home", alt: "A technician on a home services job",
    s: [["8:00", "AM", "Dana Ruiz", "AC tune-up, Dave", "Booked, reminder sent"], ["11:30", "AM", "Owen Park", "Furnace repair, Miguel", "Booked"], ["2:00", "PM", "Nina Blake", "On-site estimate, Dave", "Booked"]] },
  realestate: { c: "#7dd3fc", pill: "Real estate", h: "Built for how agents actually work.",
    p: "It answers new leads in seconds, books the showing, and qualifies the buyer. Even while you're at a closing.",
    img: "realestate", alt: "A modern home exterior for sale",
    s: [["9:30", "AM", "Liam Ford", "Showing, 14 Oak St", "Booked, reminder sent"], ["12:00", "PM", "Sofia Reyes", "Buyer call, Ana", "Booked"], ["4:30", "PM", "Noah Kim", "Listing visit, 8 Elm Ave", "Booked"]] },
};

/* The UAE use-cases page (data-set="ae" on its hero): same industries, WhatsApp-market wording,
   no calls or texts, and UAE names on the schedule. */
const INDUSTRIES_AE = {
  dental: { ...INDUSTRIES.dental, p: "It answers every WhatsApp, books the chair, and reminds them the day before. Even while you're with a patient.",
    s: [["10:00", "AM", "Mariam Al Hashimi", "Consultation, Dr. Rania", "Booked, reminder sent"], ["2:30", "PM", "James Carter", "Cleaning, Dr. Omar", "Booked"], ["4:00", "PM", "Priya Nair", "New patient, Dr. Rania", "Booked"]] },
  salon: { ...INDUSTRIES.salon, p: "It replies to every WhatsApp and DM, books the seat, and confirms the day before. Even mid-cut.",
    s: [["11:00", "AM", "Layla Hassan", "Blow-dry, Leila", "Booked, reminder sent"], ["1:30", "PM", "Sophie Martin", "Cut and colour, Grace", "Booked"], ["3:00", "PM", "Aisha Khan", "Gel nails, Grace", "Booked"]] },
  home: { ...INDUSTRIES.home, p: "It answers every message, books the visit, and captures the job details. Even while you're up on a roof.",
    s: [["8:00", "AM", "Ahmed Al Mansoori", "AC service, Khalid", "Booked, reminder sent"], ["11:30", "AM", "Rajesh Menon", "AC repair, Sara", "Booked"], ["2:00", "PM", "Fatima Hassan", "Duct cleaning, Khalid", "Booked"]] },
  realestate: { ...INDUSTRIES.realestate, p: "It answers new leads in seconds, books the viewing, and qualifies the buyer. Even while you're at a handover.",
    s: [["9:30", "AM", "Daniel Weber", "Viewing, Dubai Hills", "Booked, reminder sent"], ["12:00", "PM", "Mei Lin", "Buyer chat, Sophie", "Booked"], ["4:30", "PM", "Omar Khalid", "Viewing, Business Bay", "Booked"]] },
};

function initIndustrySwitch() {
  const hero = $("[data-industry-hero]");
  if (!hero) return;
  const btns = $$("[data-industry]", hero);
  const img = $(".ph img", hero), src = $(".ph source", hero);
  const pill = $("[data-uc-pill]", hero), h = $("[data-uc-h]", hero), p = $("[data-uc-p]", hero);
  const rows = $$(".uc-appt", hero);

  btns.forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.industry, d = (hero.dataset.set === "ae" ? INDUSTRIES_AE : INDUSTRIES)[k];
    if (!d || b.getAttribute("aria-pressed") === "true") return;
    btns.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.body.style.setProperty("--c", d.c);

    const swapPhoto = () => {
      if (src) src.srcset = `img/verticals/${d.img}.webp`;
      img.src = `img/verticals/${d.img}.jpg`;
      img.alt = d.alt;
      img.style.opacity = "1";
    };
    if (REDUCED) swapPhoto();
    else { img.style.opacity = "0"; setTimeout(swapPhoto, 260); }

    if (pill) pill.textContent = d.pill;
    swapText(h, d.h, true);
    p.textContent = d.p;
    rows.forEach((row, i) => {
      const r = d.s[i];
      row.innerHTML = apptInner({ t: r[0], ap: r[1], name: r[2], sub: r[3], stat: r[4] });
      if (REDUCED) return;
      row.classList.add("pre");
      setTimeout(() => row.classList.remove("pre"), 150 + 120 * i);
    });
  }));
}

/* ===== industry pages: ROI slider ===== */
function initROI() {
  const box = $("[data-roi]");
  if (!box) return;
  const missed = $("[data-roi-missed]", box), val = $("[data-roi-value]", box);
  const missedOut = $("[data-roi-missed-out]", box), valOut = $("[data-roi-value-out]", box), out = $("[data-roi-out]", box);
  const render = () => {
    const m = MARKETS[MKT];
    const miss = parseInt(missed.value, 10), v = parseInt(val.value, 10);
    missedOut.textContent = miss;
    valOut.textContent = money(m, v);
    out.textContent = money(m, Math.round((miss * v * 52) / 12));
  };
  missed.addEventListener("input", render);
  val.addEventListener("input", render);
  document.addEventListener("leadq:market", render);
  render();
}

/* ===== legal: contents rail from the H2s ===== */
function initTOC() {
  const toc = $(".toc"), body = $(".legal-body");
  if (!toc || !body) return;
  const secs = $$("section[id]", body);
  toc.innerHTML = secs.map((s) => `<a href="#${s.id}">${esc($("h2", s).textContent)}</a>`).join("");
  const links = $$("a", toc);
  const mark = (id) => links.forEach((a) => {
    const on = a.getAttribute("href") === `#${id}`;
    a.classList.toggle("cur", on);
    if (on && toc.scrollWidth > toc.clientWidth) a.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  const obs = io((entries) => {
    const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (hit) mark(hit.target.id);
  }, { rootMargin: "-90px 0px -60% 0px" });
  if (obs) secs.forEach((s) => obs.observe(s));
  if (secs[0]) mark(secs[0].id);
}

/* ===== enterprise enquiry ===== */
/* The site is static, so the form posts to the app, which emails it to the team inbox with the
   visitor as the reply-to (leadq-app api/enquiry.ts). The thank-you shows only once the app says
   it was sent: an enquiry that went nowhere must never be thanked. */
const ENQUIRY_URL = "https://app.leadq.co/api/enquiry";
function initEnquiry() {
  const form = $("[data-enquiry]"), done = $("[data-enquiry-done]");
  if (!form || !done) return;
  const btn = $("button[type=submit]", form), err = $("[data-enquiry-err]", form);
  const label = btn.textContent;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.market = MKT;
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = "Sending...";
    try {
      const r = await fetch(ENQUIRY_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(String(j.error || r.status));
      const first = String(data.name || "").trim().split(/\s+/)[0];
      $("[data-enquiry-first]", done).textContent = first ? ", " + first : "";
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch (x) {
      err.hidden = false;
      btn.disabled = false;
      btn.textContent = label;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initGetApp();
  initNav();
  initMarket();
  initCycle();
  initChat();
  initVideo();
  initDemos();
  initDemoRails();
  initFilmsMore();
  initVoiceSamples();
  initReveal();
  initLiveZones();
  initLiveChat();
  initTilt();
  initFill();
  initPressGroups();
  initVoiceCycle();
  initIndustrySwitch();
  initROI();
  initTOC();
  initEnquiry();
});

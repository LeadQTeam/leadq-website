// The site must describe the product that exists.
//
// It used to sell a phone app: "Set it up from your phone", "Every booking, in your pocket",
// "Add LeadQ to your phone like any app", and every screenshot on the site was a phone. There
// is no native mobile app, and the thing people will actually use it on is a computer. Selling
// an app that has not been built is the kind of promise that comes back at signup.
//
// So: lead with the browser, say the phone works too, and say the mobile app is coming.
//
//   node test/claims.test.mjs
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(new URL(".", import.meta.url).pathname.replace(/^[/]([A-Za-z]:)/, "$1"), "..")
const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"))
const read = (f) => readFileSync(path.join(ROOT, f), "utf8")

let bad = 0
const ok = (n, c, extra) => { if (!c) bad++; console.log((c ? "  ok  " : " FAIL ") + n + (c || !extra ? "" : "  " + extra)) }

// ── no page tells people to set it up from a phone ───────────────────────────
for (const f of pages) {
  const h = read(f)
  for (const claim of ["from your phone in minutes", "Minutes from your phone", "in your pocket",
                       "Add LeadQ to your phone like any app", "from your phone."])
    ok(`${f}: does not promise a phone app (${claim.slice(0, 28)})`, !h.includes(claim))
}

// ── but "your phone line" is the VOICE channel, not the device. It must survive ──
// A careless find-and-replace across these files would quietly stop selling voice.
const VOICE = { "index.html": 4, "about.html": 2, "for-real-estate.html": 2, "for-home-services.html": 2 }
for (const [f, n] of Object.entries(VOICE))
  ok(`${f}: still sells the phone line (the voice channel)`, (read(f).match(/your phone line/g) || []).length === n,
     `expected ${n}`)

// ── the home page says where it runs, and what is still coming ───────────────
const home = read("index.html")
// The hero used to have to SAY "desktop or your phone" because it only showed a phone. It now
// shows both screens playing one booking, so the picture carries it and the fine print is short
// again. What matters is that both screens are actually there.
ok("the hero shows the desktop app", /id="heroDk"/.test(home))
ok("and the customer's phone beside it", /class="cphone"/.test(home) && /data-hphone/.test(home))
// One function resolves the SAME step id on both screens, which is what makes it one timeline
// rather than two loops that drift apart.
ok("driven by one timeline, not two", /function els\(k\)\{ return \[ph\.querySelector.*dk\.querySelector/.test(read("app-mockup.js")))
ok("the fine print stays short", /Set it up in minutes\. No AI knowledge needed\./.test(home))
// 01 rule 10 says not to promise a mobile app. Rob overrode that on 2026-09-21: saying it is
// coming shows progress, and the rule is really guarding against app-store badges and download
// links for something that does not exist. The "Runs in your browser... The mobile app is coming
// soon." line under No Desk was removed at the owner's request on 2026-11-12, so only the hard
// claims are still checked.
ok("it makes no hard claim a mobile app exists", !/download the app|app store|get it on|available on the/i.test(home))
// The four desks layout (2026-11-11) dropped the "Live in minutes, from any browser" steps; the
// closing section carries the same promise now, and No Desk shows the phone as a browser screen.
// "assistant" became "front desk" on 2026-11-22, when LeadQ's positioning moved to "AI front desk".
ok("setup no longer claims to be phone-first", /Set up your front desk in minutes, from any browser\./.test(home))
// The positioning: the home page names the category in its title and hero.
ok("the home page calls LeadQ an AI front desk", /<title>LeadQ \| Your AI front desk/.test(home) && /LeadQ is the AI&nbsp;front&nbsp;desk that answers every channel/.test(home))

// ── Get the app (Dec 31, 2026): the web app on a Home Screen, taken from app.leadq.co/get ──
// Steps followed on THIS site would add the website, so every way in points at the app's page.
for (const f of ["index.html", "ae.html"]) {
  const h = read(f)
  ok(`${f}: the Get the app strip, once, with its button and code going to app.leadq.co/get`,
     (h.match(/id="get-the-app"/g) || []).length === 1 && /ga-btn" href="https:\/\/app\.leadq\.co\/get"/.test(h) && /ga-qr" href="https:\/\/app\.leadq\.co\/get"/.test(h))
}
for (const f of pages.filter((f) => /<nav class="nav-links"/.test(read(f))))
  ok(`${f}: the menu leads to it`, /<nav class="nav-links"[\s\S]*?#get-the-app" data-get-link>Get the app<[\s\S]*?<\/nav>/.test(read(f)))

// ── Instagram and Messenger are live ─────────────────────────────────────────
// From 2026-10-02 they were "coming soon" (Meta's access verification checks the site shows the
// service). Meta approved all four messaging permissions on 2026-10-21 (an earlier "live" on
// 2026-10-05 was a misread and was rolled back), and every workspace can connect them from app
// 3.185.0, so no sentence may still call them coming.
for (const f of pages.filter((f) => !/privacy|terms/.test(f))) {
  const text = read(f).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ")
  const named = text.split(/(?<=[.!?])\s+/).filter((s) => /Instagram|Messenger/.test(s))
  ok(`${f}: Instagram and Messenger are never "coming soon"`, !named.some((s) => /coming soon/i.test(s)),
     named.filter((s) => /coming soon/i.test(s)).join(" | ").slice(0, 160))
}
// Since the four desks layout they are two of the Front Desk's channels, and its copy names them.
ok("the home page sells them", /Instagram and Messenger DMs included/.test(home) && /\/svg><\/i>Instagram<\/li>/.test(home) && /\/svg><\/i>Messenger<\/li>/.test(home))
ok("and names the Facebook lead forms that already work", /Leads from your Facebook lead forms come straight in too\./.test(home))
const privacy = read("privacy-policy.html")
ok("the privacy policy covers Facebook and Instagram data", /<h2>Facebook and Instagram Data<\/h2>/.test(privacy))
ok("and says how to delete it, at a stable anchor", /id="retention-and-deletion-of-facebook-and-instagram-data"/.test(privacy))
// Amr, 2026-12-30: the people on a plan are user logins, not seats.
for (const f of pages) ok(`${f}: plans have user logins, not seats`, !/\bseats?\b/i.test(read(f).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/books the seat/g, "")))
ok("and keeps everything it carried before", /<h2>Google User Data<\/h2>/.test(privacy) && /<h2>Contact Information<\/h2>/.test(privacy))

// ── the desktop app is actually shown, not just described ────────────────────
// The markup is static in the page and the driver only animates it. Covered in depth by
// app-mockup.test.mjs, which pins it to the brief's reference implementation. The clickable tour
// below the fold was retired for the four desks layout on 2026-11-11, so the hero is where it lives.
ok("the page carries the desktop app", /id="heroDk"/.test(home))
ok("and loads the driver that animates it", /<script src="app-mockup\.js(\?v=[a-f0-9]+)?" defer><\/script>/.test(home))
ok("the app sits in a browser window", /class="appwin"/.test(home))
ok("with a real address bar", /<span>app\.leadq\.co<\/span>/.test(home))
// No Desk shows the app on a phone as the app's own four tabs, not a made-up phone app.
ok("the phone screens use the app's real tabs", ["Assistant", "Inbox", "Schedule", "Settings"].every((t) => home.includes(`</svg>${t}</span>`)))

// ── nothing still references the artwork the tour replaced ───────────────────
const css = read("styles.css")
for (const dead of ["sheet-phones", 'class="desk"'])
  ok(`no leftover markup: ${dead}`, !home.includes(dead))
ok("no rule targets the removed second phone", !/sheet-phones \.phone:nth-child\(2\)/.test(css))

// ── the UAE: the same three plans, but WhatsApp-first ────────────────────────
// No SMS, and no voice at all: AI voice agents are not permitted on UAE networks, so nothing
// may advertise one there. These pin the data, since the rendering is proven in browser.test.
const js = read("site.js")
const uae = js.slice(js.indexOf("UAE: {"), js.indexOf("};", js.indexOf("UAE: {")))
ok("its tiers use their own names, Starter, Growth and Pro", !uae.includes("planNames"))
ok("no SMS", /hasSMS: false/.test(uae))
ok("no voice, flagged separately from SMS", /hasVoice: false/.test(uae))
ok("no phone number add-on", /number: null/.test(uae))
/* Since 2026-12-17 (founder) the UAE sells Starter, Growth and Pro like North America, priced in
   AED, with North America's pools, seats and channel counts. Monthly only. */
ok("the UAE sells three plans", /plans: \["starter","growth","pro"\]/.test(uae))
ok("Starter AED 179, Growth AED 549, Pro AED 949", uae.includes("tiers: { starter: 179, growth: 549, pro: 949 }"))
ok("no yearly prices in the UAE", !/yearly:/.test(uae))
ok("the extra business is AED 729", /workspace: 729 \}/.test(uae))
ok("the UAE pools are North America's", uae.includes("credits: { starter: 1000, growth: 3000, pro: 6000 }"))
ok("seats 1 / 3 / 10", uae.includes("seats:   { starter: 1, growth: 3, pro: 10 }"))
ok("Starter 2 channels, Growth and Pro all", uae.includes('channels:{ starter: "2", growth: "All", pro: "All" }'))
ok("the credits note is sized on the new pool, with no calls or texts in it", /Growth's 3,000 credits is around 375 AI conversations a month\./.test(uae) && !/calls|texts/.test(uae.slice(uae.indexOf("creditsNote"), uae.indexOf("tiers:"))))

// Both markets have to stay whole: US must keep everything the UAE drops.
const us = js.slice(js.indexOf("US:  {"), js.indexOf("CA:  {"))
const ca = js.slice(js.indexOf("CA:  {"), js.indexOf("UAE: {"))
ok("the US still has SMS and voice", /hasSMS: true/.test(us) && /hasVoice: true/.test(us))
ok("the US still sells three plans", /plans: \["starter","growth","pro"\]/.test(us))

/* ── North America's plans since the pricing switch of 2026-12-17 (founder) ────────────────────
   Starter $49 / $69 CAD, Growth $149 / $199, Pro $259 / $349 (Pro was $349 / $469 until later
   the same day); yearly on Growth and Pro only, at ten months. Pools 2,000 / 4,000 / 8,000
   (NA_POOLS in leadq-app/api/_lib/limits.ts), seats 1 / 3 / 10, channels 2 / all / all. Both
   North American markets carry the same plan contents. */
for (const [mk, src, tiers, yearly, ws] of [
  ["US", us, "tiers: { starter: 49,  growth: 149, pro: 259 }", "yearly: { growth: 1490, pro: 2590 }", "workspace: 199 }"],
  ["CA", ca, "tiers: { starter: 69,  growth: 199, pro: 349 }", "yearly: { growth: 1990, pro: 3490 }", "workspace: 269 }"],
]) {
  ok(`${mk}: the new monthly prices`, src.includes(tiers))
  ok(`${mk}: yearly on Growth and Pro only, at the new Pro price`, src.includes(yearly))
  ok(`${mk}: two months free is ten months of the monthly price`, (() => { const mo = src.match(/tiers: \{ starter: \d+,\s+growth: (\d+), pro: (\d+) \}/), yr = src.match(/yearly: \{ growth: (\d+), pro: (\d+) \}/); return mo && yr && +yr[1] === 10 * mo[1] && +yr[2] === 10 * mo[2] })())
  ok(`${mk}: the extra business or location at its new price`, src.includes(ws))
  ok(`${mk}: the pools are 1,000 / 3,000 / 6,000`, src.includes("credits: { starter: 1000, growth: 3000, pro: 6000 }"))
  ok(`${mk}: seats 1 / 3 / 10`, src.includes("seats:   { starter: 1, growth: 3, pro: 10 }"))
  ok(`${mk}: Starter 2 channels, Growth and Pro all`, src.includes('channels:{ starter: "2", growth: "All", pro: "All" }'))
  // 3,000 / 8 credits a conversation (and a standard voice minute) is 375.
  ok(`${mk}: the credits note is sized on the new pool and rates`, /Growth's 3,000 credits is around 375 AI conversations or 375 minutes of calls/.test(src))
}
ok("the rates are the app's lq_credit_rate()", js.includes('const CREDIT_RATES = { conv: 8, smsOut: 2, smsIn: 0, wa: "included", voiceMin: 8, voiceMinPremium: 10, email: 0 };'))
ok("the packs are the 2026-12-21 ones", js.includes("const PACK_CREDITS = { small: 500, standard: 1000, large: 2500, bulk: 5000 };"))

/* The app is the authority for every figure above. Where it is checked out beside this repo
   (LEADQ_APP, or ../leadq-app), hold this file to it: the pools, the seats, the channel counts,
   the yearly prices and the credit rates. A mismatch is a customer sold something the app will
   not grant. Skipped, and said so, when there is no app checkout to read. */
const APP = process.env.LEADQ_APP || path.resolve(ROOT, "..", "leadq-app")
const appFile = (f) => { try { return readFileSync(path.join(APP, f), "utf8") } catch { return null } }
const limitsTs = appFile("api/_lib/limits.ts"), pricesTs = appFile("api/_lib/prices.ts"), ratesSql = appFile("supabase/credit-rates.sql")
if (limitsTs && pricesTs && ratesSql) {
  const pools = (name) => { const m = limitsTs.match(new RegExp(`const ${name}[^=]*= \\{ starter: (\\d+), growth: (\\d+), pro: (\\d+) \\}`)); return m ? m.slice(1).map(Number) : null }
  const naPools = pools("NA_POOLS"), aePools = pools("AE_POOLS")
  ok("app: NA_POOLS is what the site promises", JSON.stringify(naPools) === "[1000,3000,6000]", JSON.stringify(naPools))
  ok("app: AE_POOLS is what the site promises", JSON.stringify(aePools) === "[1000,3000,6000]", JSON.stringify(aePools))
  const na = limitsTs.slice(limitsTs.indexOf("const NA:"), limitsTs.indexOf("}", limitsTs.indexOf("pro:", limitsTs.indexOf("const NA:"))) + 1)
  ok("app: NA seats 1 / 3 / 10 and channels 2 / all / all",
    /starter: \{ seats: 1, channels: 2 \}/.test(na) && /growth: \{ seats: 3, channels: UNLIMITED \}/.test(na) && /pro: \{ seats: 10, channels: UNLIMITED \}/.test(na), na.replace(/\s+/g, " "))
  const annual = pricesTs.match(/growth: \{ usd: (\d+), cad: (\d+) \},\s*pro: \{ usd: (\d+), cad: (\d+) \}/)
  ok("app: ANNUAL_PRICES is the site's yearly", annual && annual.slice(1).map(Number).join() === "149000,199000,259000,349000", annual && annual.slice(1).join())
  const rate = (u) => { const m = ratesSql.match(new RegExp(`when '${u}'\\s+then (\\d+)`)); return m ? +m[1] : null }
  const rates = { conv: rate("ai_conv"), smsOut: rate("sms_out"), smsIn: rate("sms_in"), voiceMin: rate("voice_min"), voiceMinPremium: rate("voice_min_prem"), email: rate("email") }
  ok("app: lq_credit_rate() is the site's CREDIT_RATES", JSON.stringify(rates) === JSON.stringify({ conv: 8, smsOut: 2, smsIn: 0, voiceMin: 8, voiceMinPremium: 10, email: 0 }), JSON.stringify(rates))
} else console.log("  skip  app cross-check: no leadq-app checkout at " + APP + " (set LEADQ_APP)")

// ── the pricing page says what each plan now includes ───────────────────────
const pricing = read("pricing.html")
ok("Growth is recommended, not 'most popular' (there are no customers yet)", pricing.includes('<span class="flag">Recommended</span>') && !/most popular/i.test(pricing))
ok("Starter: 1 user login and 2 messaging channels everywhere, a number for texting in North America, no voice",
  pricing.includes("<li>1 user login</li><li>2 messaging channels</li><li data-na-only>1 phone number for texting</li>") && !/no voice/i.test(pricing))
ok("Growth: every channel and the standard-voice receptionist",
  pricing.includes("<li data-na-only>All 7 channels, phone line included</li><li data-wa-only hidden>Every channel: WhatsApp, web chat, email, Instagram and Messenger</li><li class=\"voice\" data-needs-voice>AI voice receptionist, standard voices</li>"))
ok("the pricing page's defaults are the new US figures",
  pricing.includes('<span data-price="pro">$259</span>') && pricing.includes('data-cell="growth.credits">3,000<') && pricing.includes('data-cell="pro.credits">6,000<') && pricing.includes('<td data-addon="workspace">$199 USD/mo</td>'))
for (const line of ["Premium, more natural voices", "Live call transfer to a person", "AI summary of every customer",
                    "Manage your assistant from Claude", "Free US texting registration ($99 value)", "Priority support"])
  ok(`Pro: ${line}`, pricing.includes(`>${line}</li>`))
ok("the old feature names are gone", !/Contact Summary|Claude connector|A2P registration fee waived|part of Pro/.test(pricing))
ok("the voice strip says Growth and Pro, at the new rate", pricing.includes("AI Receptionist, on Growth and Pro") && pricing.includes("About 8 credits a minute (premium voices 10, on Pro)"))
ok("the compare table has premium voices and live call transfer", pricing.includes('<th scope="row">Premium voices</th>') && pricing.includes('<th scope="row">Live call transfer</th>'))
ok("the receptionist row is ticked on Growth", /<th scope="row">AI voice receptionist<\/th><td><span class="no">No<\/span><\/td><td data-plan="growth" class="hot"><span class="yes voice"/.test(pricing))
ok("the voice rate is split into standard and premium", pricing.includes("<small>Standard voice</small></td><td>8</td>") && pricing.includes("<small>Premium voice, on Pro</small></td><td>10</td>"))
ok("the packs are the 2026-12-21 ones", ["Small<small>500", "Standard<small>1,000", "Large<small>2,500", "Bulk<small>5,000"].every((p) => pricing.includes(p)))
ok("A2P is free with Pro", pricing.includes("US texting registration (A2P)<small>One-time, US only. Free with Pro</small>"))

// ── no page still sells voice as Pro-only, or quotes an old figure ───────────
for (const f of pages) {
  const h = read(f)
  ok(`${f}: no old plan figure`, !/220 credits|120,000 credits|45,000 credits|20,000 credits|on the Pro plan|comes with the Pro plan|Included in Pro\b|phone line on Pro\b/.test(h),
     (h.match(/.{40}(220 credits|120,000 credits|45,000 credits|20,000 credits|on the Pro plan|comes with the Pro plan|Included in Pro\b|phone line on Pro\b).{0,40}/) || [""])[0])
}
ok("the home page offers the new entry price", /"offers":\{"@type":"Offer","price":"49","priceCurrency":"USD"\}/.test(home))

// Voice is hidden by its own flag, never by the North America flag, or the UAE would show it
// the moment anything else changed.
const build = read("docs/build-site.js")
ok("the Voice AI nav link is voice-gated", /\["voice\.html", "Voice AI", "voice", "voice"\]/.test(build))
ok("the voice page tells a UAE visitor plainly", /isn't available in the UAE/.test(build))
ok("no voice element is keyed to North America instead", !/voice-strip[^>]*data-na-only/.test(build))

// ── the voices a visitor can hear are the app's own ──────────────────────────
// The home page's voice band and voice.html share one chip list (voiceChips in build-site.js),
// each chip playing that voice's real sample from the app. Every sample must be in the repo.
const voicesOn = (f) => [...read(f).matchAll(/data-voice="(audio\/voices\/[a-z]+\.mp3)"/g)].map((m) => m[1])
const homeVoices = voicesOn("index.html")
ok("the home page lets you hear four voices", homeVoices.length === 4, homeVoices.join(" "))
ok("voice.html plays the same four", voicesOn("voice.html").join() === homeVoices.join(), voicesOn("voice.html").join(" "))
ok("and every sample is in the repo", homeVoices.every((v) => { try { return readFileSync(path.join(ROOT, v)).length > 20000 } catch { return false } }))

console.log(bad ? `\n${bad} FAILED` : "\nOK site claims match the product")
process.exit(bad ? 1 : 0)

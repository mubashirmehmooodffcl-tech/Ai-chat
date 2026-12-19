/*! Harbor Chat widget v1.0.0
 *  One-file floating receptionist chat. Add it to any website with a single <script> tag.
 *  It runs inside a Shadow DOM, so its styles never touch the host site and the host site's CSS never touches it.
 *  It contains NO API keys. AI replies and appointment requests go to YOUR backend (see data-api).
 */
(function () {
  "use strict";
  if (window.HarborChat) return; // never load twice

  var SCRIPT = document.currentScript || document.querySelector("script[data-harbor-chat]") || document.querySelector('script[src*="widget.js"]');
  var DS = (SCRIPT && SCRIPT.dataset) || {};
  var VERSION = "1.0.0";

  /* =====================  DEFAULTS (sample business, replace via data-* or HarborChatConfig)  ===================== */
  var DEFAULTS = {
    name: "Harbor Dental", tagline: "Family and cosmetic dentistry", botName: "Maya", term: "clinic",
    initial: "", logo: "",            // logo: a data: image or a full https image URL allowed by the site's policy. Empty shows the first letter.
    brand: "#0e4b4f", accent: "#e8a33d", theme: "light",   // theme: light | dark | auto
    position: "right", zIndex: 2147483000, launcherLabel: "Chat with us", autoOpen: false,
    phone: "(555) 014-2290", email: "hello@harbordental.example", address: "214 Pier Street, Suite 3, Harbor City", whatsapp: "",
    slotMinutes: 30,
    hours: { 0: null, 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 19], 5: [9, 16], 6: [9, 13] },
    services: [
      { n: "Check-up and cleaning", p: "$95" }, { n: "Teeth whitening", p: "$240" }, { n: "Fillings", p: "from $120" },
      { n: "Emergency visit", p: "$150" }, { n: "Root canal", p: "from $450" }, { n: "Crown", p: "from $600" },
      { n: "Braces and clear aligners", p: "quote after exam" }, { n: "Consultation", p: "Free" }
    ],
    faqs: [
      { k: ["hours","open","opening","close","closing","timing","timings","when"], a: "Our opening hours are:\n{hours}" },
      { k: ["price","prices","cost","fee","fees","charge","pricing","rate","rates","services","service","offer","treatment","treatments"], a: "Here is what we offer:\n{services}\n\nFinal prices are confirmed at your visit." },
      { k: ["where","location","address","directions","find","parking","map"], a: "You will find us at {address}. Free parking is available behind the building." },
      { k: ["phone","call","number","contact","email","reach"], a: "You can call us on {phone} or email {email}." },
      { k: ["insurance","insured","coverage","cover"], a: "We accept most major dental insurance plans. Bring your card to your visit and we will handle the claim for you." },
      { k: ["emergency","urgent","pain","toothache","broken","knocked"], a: "For a dental emergency, call {phone} right away and we will fit you in the same day where possible. If you have severe swelling or trouble breathing, go to your nearest emergency room." },
      { k: ["cancel","reschedule","change","move"], a: "You can cancel or reschedule free of charge up to 24 hours before your visit. Please call {phone} to make the change." },
      { k: ["new","first","patient","patients","bring","paperwork"], a: "New patients are always welcome. Please arrive 10 minutes early and bring a photo ID and your insurance card if you have one. Your first consultation is free." },
      { k: ["kids","child","children","family","baby"], a: "Yes, we see patients of all ages, including children from age 2." },
      { k: ["pay","payment","card","cash","installment","installments"], a: "We accept cash, all major cards and monthly payment plans for larger treatments." },
      { k: ["root","canal","nerve","endodontic","abscess"], a: "A root canal removes infected tissue from inside a tooth so it can be saved. It is done under local anaesthetic and feels much like a filling. Most people are back to normal the next day. The price is listed under services and is confirmed after an exam." },
      { k: ["crown","crowns","cap","bridge","bridges","veneer","veneers"], a: "Crowns and bridges restore damaged or missing teeth. After an exam and X-ray we give you a written plan and quote. The crown price is listed under services." },
      { k: ["braces","aligner","aligners","invisalign","crooked","straighten","orthodontic","gap","gaps"], a: "We offer braces and clear aligners. Start with a free consultation: we check your teeth, discuss options and give you a quote and timeline." },
      { k: ["implant","implants","denture","dentures","missing"], a: "We discuss implants and dentures at a free consultation. We examine the area, take X-rays and give you a written plan and quote." },
      { k: ["whiten","whitening","yellow","stain","stains","bleaching"], a: "Professional whitening takes about an hour and can lighten teeth several shades. The price is listed under services. Tell us first if you have sensitive teeth or gum problems." },
      { k: ["wisdom","extract","extraction","remove","pulled"], a: "We can assess wisdom teeth and other extractions at a consultation, usually with an X-ray. The dentist will explain the options and any aftercare before you decide." },
      { k: ["sensitive","sensitivity","cold","hot","cavity","cavities","decay","hole","chipped","cracked"], a: "Sensitivity, cavities and chipped teeth are best checked in person, because I cannot diagnose from a chat. A check-up with X-rays usually finds the cause. If you have pain or swelling, ask about an emergency visit." },
      { k: ["gum","gums","bleeding","bleed","swollen","gingivitis"], a: "Bleeding or swollen gums are often a sign of gum disease and usually improve with a professional cleaning and better home care. Please book a check-up so a dentist can look." },
      { k: ["breath","smell","halitosis"], a: "Bad breath is commonly linked to plaque, gum problems or tooth decay. A cleaning and check-up can find the cause." },
      { k: ["scared","afraid","fear","anxious","nervous","anxiety","sedation","numb","hurt","painful"], a: "Many patients feel nervous, and our team is used to it. We explain each step, use local anaesthetic so treatment is comfortable, and you can raise a hand to pause at any time. Mention your concerns when you book." },
      { k: ["long","duration","minutes","xray","xrays","scan"], a: "A check-up and cleaning usually takes 45 to 60 minutes, including X-rays if needed. Fillings take 30 to 60 minutes and a root canal 60 to 90 minutes." },
      { k: ["demo","real","robot","bot","ai","fake","automated","chatbot"], a: "I am an automated virtual receptionist with built-in answers. I cannot book appointments myself and I do not give medical advice. To reach the {term}, call {phone}." }
    ],
    welcome: "Hello, and welcome to {name}. I am {bot}, the virtual receptionist. I can answer common questions and prepare an appointment request summary. Nothing you type here is sent to the {term} unless you choose the call or email buttons. How can I help?",
    welcomeLive: "Hello, and welcome to {name}. I am {bot}, the virtual receptionist. I can answer questions about the {term}, take your details and send an appointment request to the {term}. A request is not a booking until the {term} confirms it. How can I help?",
    fallback: "I could not find that in my built-in answers. Here is how I can help:",
    api: { enabled: false, baseUrl: "", chat: "/api/chat", appointments: "/api/appointments", config: "/api/widget-config", timeoutMs: 20000 }
  };

  /* =====================  config helpers  ===================== */
  var isObj = function (v) { return v && typeof v === "object" && !Array.isArray(v); };
  function merge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      if (isObj(b[k]) && isObj(a[k])) merge(a[k], b[k]); else a[k] = b[k];
    });
    return a;
  }
  function fromDataset() {
    var o = {}, keys = { name: "name", tagline: "tagline", botName: "botName", welcome: "welcome", color: "brand", accent: "accent", phone: "phone", email: "email", address: "address", whatsapp: "whatsapp", logo: "logo", position: "position", theme: "theme", launcherLabel: "launcherLabel", term: "term", initial: "initial" };
    Object.keys(keys).forEach(function (k) { if (DS[k] !== undefined && DS[k] !== "") o[keys[k]] = DS[k]; });
    if (DS.zIndex) o.zIndex = Number(DS.zIndex) || DEFAULTS.zIndex;
    if (DS.autoOpen) o.autoOpen = DS.autoOpen === "true";
    if (DS.api) { o.api = { enabled: true, baseUrl: DS.api === "auto" ? scriptOrigin() : DS.api }; }
    return o;
  }
  function scriptOrigin() { try { return new URL(SCRIPT.src, location.href).origin; } catch (e) { return ""; } }
  var okColor = function (c) { return /^#[0-9a-f]{3,8}$/i.test(c || ""); };

  /* =====================  boot: defaults < remote config < window.HarborChatConfig < data-* attributes  ===================== */
  function boot() {
    var inline = window.HarborChatConfig || {}, data = fromDataset();
    var CFG = merge(merge(JSON.parse(JSON.stringify(DEFAULTS)), {}), {});
    var apiBase = (data.api && data.api.baseUrl) || (inline.api && inline.api.baseUrl) || "";
    var cfgUrl = DS.config || (apiBase ? apiBase.replace(/[/]+$/, "") + DEFAULTS.api.config : "");
    var finish = function (remote) {
      merge(CFG, remote); merge(CFG, inline); merge(CFG, data);
      if (CFG.api.baseUrl && !("enabled" in (inline.api || {})) && !data.api) CFG.api.enabled = true;
      if (CFG.name === DEFAULTS.name && CFG.phone === DEFAULTS.phone && window.console) console.warn("[Harbor Chat] Showing the sample business details. Set your own with data-* attributes or window.HarborChatConfig.");
      mount(CFG);
    };
    if (!cfgUrl) return finish({});
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 5000);
    fetch(cfgUrl, { credentials: "omit", signal: ctl.signal })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { clearTimeout(t); finish(isObj(j) ? j : {}); })
      .catch(function () { clearTimeout(t); finish({}); });
  }

  /* =====================  styles and markup (all inside the shadow root)  ===================== */
  var CSS = [
    "*{box-sizing:border-box}[hidden]{display:none!important}",
    ".w{--brand:#0e4b4f;--accent:#e8a33d;--surface:#fff;--bg:#eef3f3;--ink:#14292b;--muted:#5d7476;--bot:#eef4f4;--line:#d5e1e1;--ok:#1d7a4d;--err:#b3382c;font:400 15px/1.5 'Segoe UI',system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;color:var(--ink);letter-spacing:normal;text-align:left}",
    ".w.dark{--surface:#13282a;--bg:#0c1819;--ink:#e6f0f0;--muted:#92abad;--bot:#1b3436;--line:#27474a;--ok:#5fcb92;--err:#ff8b7d}",
    "button,input,select,textarea{font:inherit;color:inherit;margin:0}",
    ".launcher{position:fixed;bottom:calc(20px + env(safe-area-inset-bottom,0px));right:20px;width:60px;height:60px;border-radius:50%;border:0;padding:0;background:var(--brand);color:#fff;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.28);display:grid;place-items:center;z-index:calc(var(--z) + 1);transition:transform .15s}",
    ".w.left .launcher{right:auto;left:20px}.launcher:hover{transform:scale(1.06)}.launcher svg{width:28px;height:28px}.ic-x{display:none}.w.open .ic-chat{display:none}.w.open .ic-x{display:block}",
    ".panel{position:fixed;bottom:calc(92px + env(safe-area-inset-bottom,0px));right:20px;width:384px;max-width:calc(100vw - 40px);height:min(660px,calc(100vh - 120px));height:min(660px,calc(100dvh - 120px - env(safe-area-inset-bottom,0px)));background:var(--surface);border-radius:20px;box-shadow:0 12px 48px rgba(10,30,32,.3);display:flex;flex-direction:column;overflow:hidden;z-index:var(--z);animation:pop .18s ease-out}",
    ".w.left .panel{right:auto;left:20px}@keyframes pop{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}",
    ".top{display:flex;align-items:center;gap:8px;padding:12px 14px;background:var(--brand);color:#fff}",
    ".av{width:40px;height:40px;border-radius:50%;background:var(--accent);color:#2b1a00;display:grid;place-items:center;font-weight:700;font-size:17px;flex:none;overflow:hidden}",
    ".av img{width:100%;height:100%;object-fit:cover;display:block}",
    ".nm{flex:1;min-width:0}.nm b,.nm small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nm b{font-size:16px}.nm small{opacity:.85;font-size:13px}",
    ".ghost{background:none;border:1px solid var(--line);color:var(--ink);border-radius:10px;padding:6px 11px;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}",
    ".top .ghost{border-color:rgba(255,255,255,.45);color:#fff;padding:5px 9px;font-size:13px}",
    ".x{background:none;border:0;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:2px 6px}",
    ".demo{background:var(--accent);color:#2b1a00;font-weight:600;font-size:12.5px;line-height:1.35;padding:6px 12px;text-align:center}",
    ".log{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px;display:flex;flex-direction:column;gap:10px;background:var(--surface)}",
    ".msg{max-width:86%;padding:9px 13px;border-radius:18px;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".msg.bot{background:var(--bot);border-bottom-left-radius:5px;align-self:flex-start}.msg.me{background:var(--brand);color:#fff;border-bottom-right-radius:5px;align-self:flex-end}",
    ".typing{display:flex;gap:4px;padding:13px}.typing i{width:7px;height:7px;border-radius:50%;background:var(--muted);animation:b 1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}",
    "@keyframes b{0%,60%,100%{opacity:.3}30%{opacity:1}}",
    ".chips,.acts{display:flex;flex-wrap:wrap;gap:8px}.chips{align-self:flex-start;max-width:100%}.acts{margin-top:12px}",
    ".chip{border:1.5px solid var(--brand);background:none;color:var(--brand);border-radius:99px;padding:6px 13px;font-size:14px;cursor:pointer}.w.dark .chip{color:var(--ink)}.chip:hover{background:var(--brand);color:#fff}",
    ".note{align-self:center;font-size:12px;color:var(--muted);text-align:center}.hn{font-size:13px;color:var(--muted);margin:10px 0 0}",
    ".card{align-self:flex-start;width:min(100%,360px);border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--surface)}",
    ".card h3{font-size:17px;font-weight:700;margin:0 0 8px}.card .hs{margin:0;color:var(--muted)}",
    ".card label{display:block;font-size:14px;font-weight:600;margin:9px 0 4px}",
    ".card input,.card select,.card textarea{width:100%;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px 11px}",
    ".card textarea{min-height:60px;resize:vertical}.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
    ".btn{margin-top:12px;width:100%;background:var(--accent);color:#2b1a00;border:0;border-radius:10px;padding:11px;font-size:16px;font-weight:700;cursor:pointer}.btn:disabled{opacity:.5;cursor:default}",
    ".pri{background:var(--accent);color:#2b1a00;border-color:var(--accent);font-weight:600}",
    ".card .e{color:var(--err);font-size:14px;margin:8px 0 0;min-height:1em}.ref{font-size:19px;font-weight:700;color:var(--ok)}",
    ".sum{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14.5px;margin:10px 0 0}.sum dt{color:var(--muted)}.sum dd{margin:0;overflow-wrap:anywhere}",
    ".bar{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line);background:var(--surface)}",
    ".bar input{flex:1;min-width:0;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:99px;padding:11px 15px}",
    ".send{width:44px;height:44px;border:0;border-radius:50%;background:var(--brand);color:#fff;cursor:pointer;display:grid;place-items:center;flex:none;padding:0}",
    ".sheet{position:absolute;inset:0;background:var(--surface);z-index:3;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:14px}",
    ".sheet h2{font-size:15px;font-weight:700;margin:0 0 6px}.sheet h1{font-size:22px;margin:0}.sheet p{margin:2px 0 0;color:var(--muted)}",
    ".hrs{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;font-size:14px;margin:0}.hrs dt{color:var(--muted)}.hrs dd{margin:0;text-align:right}",
    ".st{display:inline-flex;align-items:center;gap:8px;background:var(--bot);padding:5px 12px;border-radius:99px;font-size:14px;width:fit-content}.dot{width:9px;height:9px;border-radius:50%;background:#2fb26a}.dot.off{background:#e0705f}",
    ".contact{display:grid;gap:5px;font-size:14px}.contact a{color:var(--brand)}.w.dark .contact a{color:var(--ink)}",
    "button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}",
    "@media (max-width:520px){.w .panel,.w.left .panel{inset:0;width:auto;max-width:none;height:auto;border-radius:0;animation:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.w.open .launcher{display:none}.row{grid-template-columns:1fr}.msg{max-width:90%}.top{padding-top:calc(12px)}}",
    "@media (prefers-reduced-motion:reduce){.panel{animation:none}.typing i{animation:none}.launcher{transition:none}}"
  ].join("\n");

  var ICON_CHAT = '<svg class="ic-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var ICON_X = '<svg class="ic-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var ICON_SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>';
  var TPL = '<div class="w">'
    + '<button class="launcher" type="button" aria-expanded="false" aria-controls="panel">' + ICON_CHAT + ICON_X + '</button>'
    + '<section class="panel" id="panel" role="dialog" aria-label="Chat" hidden>'
    + '<header class="top"><div class="av"></div><div class="nm"><b></b><small></small></div>'
    + '<button class="ghost" type="button" data-a="info">Info</button><button class="ghost" type="button" data-a="reset">Reset</button>'
    + '<button class="x" type="button" data-a="close" aria-label="Close chat">&times;</button></header>'
    + '<div class="demo"></div><div class="log" role="log" aria-live="polite"></div>'
    + '<form class="bar" autocomplete="off"><input type="text" placeholder="Type your message" aria-label="Type your message" maxlength="400"><button class="send" type="submit" aria-label="Send message">' + ICON_SEND + '</button></form>'
    + '<div class="sheet" hidden></div></section></div>';

  /* =====================  the widget  ===================== */
  function mount(CFG) {
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { mount(CFG); }, { once: true }); return; }
    if (window.HarborChat) return;
    var host = document.createElement("div");
    if (!host.attachShadow) return; // very old browsers: do nothing, never break the site
    host.setAttribute("data-harbor-chat-host", "");
    host.style.cssText = "all:initial;display:block;width:0;height:0;";
    var R = host.attachShadow({ mode: "open" });
    R.innerHTML = "<style>" + CSS + "</style>" + TPL;
    document.body.appendChild(host);

    var q = function (s) { return R.querySelector(s); };
    var W = q(".w"), panel = q(".panel"), launcher = q(".launcher"), log = q(".log"), form = q(".bar"), inp = form.querySelector("input"), sheet = q(".sheet");
    var T = CFG.term || "clinic", live = function () { return !!(CFG.api && CFG.api.enabled); };
    var dark = CFG.theme === "dark" || (CFG.theme === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    W.className = "w" + (CFG.position === "left" ? " left" : "") + (dark ? " dark" : "");
    W.style.setProperty("--z", String(CFG.zIndex));
    if (okColor(CFG.brand)) W.style.setProperty("--brand", CFG.brand);
    if (okColor(CFG.accent)) W.style.setProperty("--accent", CFG.accent);
    launcher.setAttribute("aria-label", CFG.launcherLabel); launcher.title = CFG.launcherLabel;
    panel.setAttribute("aria-label", "Chat with " + CFG.name);

    var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var h12 = function (h, m) { m = m || 0; return ((h % 12) || 12) + ":" + String(m).padStart(2, "0") + " " + (h >= 12 && h < 24 ? "PM" : "AM"); };
    var hoursText = function () { return [1, 2, 3, 4, 5, 6, 0].map(function (d) { return DAYS[d].slice(0, 3) + ": " + (CFG.hours[d] ? h12(CFG.hours[d][0]) + " to " + h12(CFG.hours[d][1]) : "Closed"); }).join("\n"); };
    var servicesText = function () { return CFG.services.map(function (s) { return "\u2022 " + s.n + ": " + s.p; }).join("\n"); };
    var fill = function (t) { return t.replace(/\{(\w+)\}/g, function (_, k) { var m = { hours: hoursText(), services: servicesText(), phone: CFG.phone, email: CFG.email, address: CFG.address, name: CFG.name, bot: CFG.botName, term: T }; return m[k] || ""; }); };
    var initialOf = function () { return CFG.initial || (CFG.name || "?").trim().charAt(0).toUpperCase(); };
    function paintLogo(el) {
      el.textContent = "";
      if (CFG.logo) { var i = new Image(); i.alt = CFG.name + " logo"; i.onerror = function () { el.textContent = initialOf(); }; i.src = CFG.logo; el.append(i); } else el.textContent = initialOf();
    }

    /* ---- session memory (this browser tab only) ---- */
    var SKEY = "harborchat-session:" + CFG.name;
    var sess = {
      get: function () { try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { return null; } },
      set: function (v) { try { sessionStorage.setItem(SKEY, JSON.stringify(v)); } catch (e) {} },
      clear: function () { try { sessionStorage.removeItem(SKEY); } catch (e) {} }
    };
    var transcript = [], hist = [], lead = { name: "", email: "", phone: "" }, flow = null, isOpen = false, started = false;
    var saveSession = function () { sess.set({ t: transcript, lead: lead, hist: hist, o: isOpen ? 1 : 0 }); };

    /* ---- header, info sheet, banner ---- */
    function openStatus() {
      var n = new Date(), h = CFG.hours[n.getDay()], t = n.getHours() + n.getMinutes() / 60;
      if (h && t >= h[0] && t < h[1]) return { open: true, text: "Open now, closes " + h12(h[1]) };
      for (var i = 0; i < 8; i++) { var d = (n.getDay() + i) % 7, x = CFG.hours[d]; if (x && (i > 0 || t < x[0])) return { open: false, text: "Closed, opens " + (i === 0 ? "today" : i === 1 ? "tomorrow" : DAYS[d]) + " at " + h12(x[0]) }; }
      return { open: false, text: "Closed" };
    }
    function renderHeader() {
      paintLogo(q(".av")); q(".nm b").textContent = CFG.botName + " at " + CFG.name; q(".nm small").textContent = openStatus().text;
      q(".demo").textContent = live() ? "AI assistant. Appointment requests go to the " + T + " for confirmation: nothing is booked until the " + T + " confirms." : "Chat preview: nothing you type here is sent to the " + T + ". Use the call or email buttons to reach us.";
    }
    function renderInfo() {
      var st = openStatus();
      sheet.innerHTML = '<button class="ghost" type="button" data-a="infoclose" style="width:fit-content">Close</button><div><h1></h1><p></p></div><div class="st"><span class="dot' + (st.open ? "" : " off") + '"></span><span></span></div><div><h2>Opening hours</h2><dl class="hrs"></dl></div><div><h2>Contact</h2><div class="contact"></div></div>';
      var s = function (x) { return sheet.querySelector(x); };
      s("h1").textContent = CFG.name; s("p").textContent = CFG.tagline; s(".st span:last-child").textContent = st.text;
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { var a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = DAYS[d]; b.textContent = CFG.hours[d] ? h12(CFG.hours[d][0]) + " to " + h12(CFG.hours[d][1]) : "Closed"; s(".hrs").append(a, b); });
      var c = s(".contact");
      [["tel:" + String(CFG.phone).replace(/[^0-9+]/g, ""), CFG.phone], ["mailto:" + CFG.email, CFG.email]].forEach(function (x) { if (!x[1]) return; var a = document.createElement("a"); a.href = x[0]; a.textContent = x[1]; c.append(a); });
      if (CFG.address) { var ad = document.createElement("span"); ad.textContent = CFG.address; c.append(ad); }
    }

    /* ---- chat primitives ---- */
    var scroll = function () { log.scrollTop = log.scrollHeight; };
    function bubble(cls, text) {
      var d = document.createElement("div"); d.className = "msg " + cls; d.textContent = text; log.append(d); scroll();
      if (cls === "me" || cls === "bot") { transcript.push({ c: cls, t: text }); saveSession(); }
      return d;
    }
    var me = function (t) { return bubble("me", t); };
    function typingEl() { var t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<i></i><i></i><i></i>"; log.append(t); scroll(); return t; }
    function bot(text, delay) {
      if (delay === undefined) delay = 550;
      return new Promise(function (res) { var t = typingEl(); setTimeout(function () { t.remove(); res(bubble("bot", fill(text))); }, delay); });
    }
    function chips(list) {
      var w = document.createElement("div"); w.className = "chips";
      list.forEach(function (it) { var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = it[0]; b.onclick = function () { w.remove(); me(it[0]); it[1](); }; w.append(b); });
      log.append(w); scroll();
    }
    var MAIN = function () { chips([["Book an appointment", startBooking], ["Opening hours", function () { answer("hours"); }], ["Services and prices", function () { answer("prices"); }], ["Location", function () { answer("where"); }], ["Human support", startCallback]]); };

    /* ---- AI backend (the key lives on YOUR server only) ---- */
    var aiDownUntil = 0, aiWarned = false;
    var apiUrl = function (p) { return String(CFG.api.baseUrl || "").replace(/[/]+$/, "") + p; };
    function post(path, body) {
      var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, CFG.api.timeoutMs);
      return fetch(apiUrl(path), { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .finally(function () { clearTimeout(timer); });
    }
    async function askAI(text) {
      hist.push({ role: "user", content: text.slice(0, 500) }); if (hist.length > 12) hist.splice(0, hist.length - 12);
      var d = await post(CFG.api.chat, { messages: hist });
      if (!d || typeof d.reply !== "string" || !d.reply.trim()) throw new Error("Bad reply");
      hist.push({ role: "assistant", content: d.reply }); return d;
    }
    async function aiAnswer(text) {
      var t = typingEl();
      try {
        var d = await askAI(text); t.remove(); aiWarned = false; bubble("bot", d.reply.slice(0, 1200));
        if (d.intent === "appointment") startBooking(); else if (d.intent === "human") startCallback();
        else chips([["Book an appointment", startBooking], ["Human support", startCallback]]);
        return true;
      } catch (e) {
        t.remove(); hist.pop(); aiDownUntil = Date.now() + 60000;
        if (!aiWarned) { aiWarned = true; await bot("The AI service is not reachable right now, so I will answer from my built-in knowledge instead. Sending requests to the " + T + " may also fail until it is back."); }
        return false;
      }
    }

    /* ---- built-in knowledge base ---- */
    function match(text) {
      var w = text.toLowerCase().match(/[a-z]+/g) || [], best = null, top = 0;
      var st = function (x) { return x.replace(/(ing|es|s)$/, ""); }, ws = w.map(st), lw = text.toLowerCase();
      CFG.faqs.forEach(function (f) { var s = f.k.reduce(function (n, k) { return n + (k.indexOf(" ") > -1 ? (lw.indexOf(k) > -1 ? 2 : 0) : (ws.indexOf(st(k)) > -1 ? 1 : 0)); }, 0); if (s > top) { top = s; best = f; } });
      return best;
    }
    async function answer(text) {
      if (live() && Date.now() > aiDownUntil && await aiAnswer(text)) return;
      var low = text.toLowerCase();
      if (/\b(book|appointment|appoint|schedule|reserve|booking)\b/.test(low)) return startBooking();
      if (/\b(human|person|agent|staff|callback|call me|speak to|talk to)\b/.test(low)) return startCallback();
      if (/^(hi|hello|hey|salam|assalam|good (morning|afternoon|evening))\b/.test(low)) { await bot("Hello! How can I help you today?"); return MAIN(); }
      if (/\b(thanks|thank you|shukria)\b/.test(low)) { await bot("You are welcome. Is there anything else I can help with?"); return MAIN(); }
      var sv = /price|cost|how much|fee|charge|rate/.test(low) && CFG.services.find(function (s) { return s.n.toLowerCase().split(/[^a-z]+/).some(function (w) { return w.length > 4 && ["teeth", "visit"].indexOf(w) < 0 && low.indexOf(w) > -1; }); });
      if (sv) { await bot(sv.n + ": " + sv.p + ". Final prices are confirmed at the " + T + " after an exam."); return chips([["Book an appointment", startBooking], ["All services and prices", function () { answer("prices"); }]]); }
      var f = match(text);
      if (f) { await bot(f.a); return chips([["Book an appointment", startBooking], ["Ask something else", function () { bot("Go ahead, I am listening."); }]]); }
      await bot(CFG.fallback); chips([["Human support", startCallback], ["Book an appointment", startBooking], ["Opening hours", function () { answer("hours"); }]]);
    }

    /* ---- collecting name, email and phone ---- */
    var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
    var isPhone = function (v) { return /^[+()\d\s-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7; };
    function ensureContact(after) {
      if (lead.name && lead.email && lead.phone) return after();
      flow = { step: !lead.name ? "name" : !lead.email ? "email" : "phone", after: after }; prompt1();
    }
    async function prompt1() { await bot({ name: "First, may I have your full name?", email: "Thanks. What is your email address?", phone: "And the best phone number to reach you on?" }[flow.step]); }
    async function handleFlow(text) {
      var s = flow.step;
      if (s === "name") {
        if (text.length < 2 || /\d{3,}/.test(text)) { await bot("Please type your name, for example Sara Khan."); return; }
        lead.name = text.replace(/\s+/g, " ").trim(); flow.step = "email";
      } else if (s === "email") {
        if (!isEmail(text)) { await bot("That email does not look right. Please use the format name@example.com."); return; }
        lead.email = text.trim(); flow.step = "phone";
      } else if (s === "phone") {
        if (!isPhone(text)) { await bot("Please enter a valid phone number, with digits only and an optional + or area code."); return; }
        lead.phone = text.trim(); var after = flow.after; flow = null; saveSession();
        await bot("Thank you, " + lead.name.split(" ")[0] + ". " + (live() ? "I have your details for this request." : "I will use these details only to prepare your summary. Nothing is sent anywhere.")); return after();
      }
      prompt1();
    }

    /* ---- human support ---- */
    var chatText = function () { return (lead.name ? ["Name: " + lead.name, "Phone: " + lead.phone, "Email: " + lead.email, ""] : []).concat(transcript.map(function (m) { return (m.c === "me" ? "Customer: " : CFG.botName + ": ") + m.t; })).join("\n").slice(-1500); };
    var copyText = async function (t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };
    function humanCard() {
      var st = openStatus(), c = document.createElement("div"); c.className = "card";
      c.innerHTML = '<h3>Talk to a person</h3><p class="hs"></p><div class="acts"></div><p class="hn">These buttons open your phone or email app. Nothing is sent until you place the call or press send in your email app. The email draft includes this chat.</p>';
      c.querySelector(".hs").textContent = st.text; var acts = c.querySelector(".acts");
      var link = function (label, href, pri) { var a = document.createElement("a"); a.className = "ghost" + (pri ? " pri" : ""); a.href = href; a.textContent = label; acts.append(a); };
      if (CFG.phone) link("Call " + CFG.phone, "tel:" + String(CFG.phone).replace(/[^0-9+]/g, ""), true);
      if (CFG.email) link("Email the " + T, "mailto:" + CFG.email + "?subject=" + encodeURIComponent("Enquiry from website chat") + "&body=" + encodeURIComponent(chatText()));
      if (CFG.whatsapp) link("WhatsApp", "https://wa.me/" + String(CFG.whatsapp).replace(/[^0-9]/g, ""));
      log.append(c); scroll();
    }
    async function startCallback() {
      await bot("You can reach a person using the options below. " + (live() ? "I can also send a callback request to the " + T + "'s system." : "This chat cannot send messages or ring you back by itself."));
      humanCard();
      if (!live()) return MAIN();
      chips([["Request a callback", function () { ensureContact(async function () {
        try { var r = await post(CFG.api.appointments, { type: "callback", name: lead.name, phone: lead.phone, email: lead.email }); if (!r || !r.status) throw new Error("Bad reply"); await bot("Your callback request was received by the " + T + "'s system. A call at a set time is not guaranteed. For urgent help, call {phone}."); }
        catch (e) { await bot("I could not send your callback request, so the " + T + " did not receive it. Please call {phone}."); }
        MAIN(); }); }], ["Back to the menu", MAIN]]);
    }

    /* ---- appointment request ---- */
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var ymd = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    function slotsFor(ds) {
      if (!ds) return []; var p = ds.split("-").map(Number), dt = new Date(p[0], p[1] - 1, p[2]), h = CFG.hours[dt.getDay()]; if (!h) return [];
      var out = [], now = new Date(), isToday = ymd(now) === ds, nowMin = now.getHours() * 60 + now.getMinutes() + 30;
      for (var t = h[0] * 60; t + CFG.slotMinutes <= h[1] * 60; t += CFG.slotMinutes) { if (isToday && t < nowMin) continue; out.push(t); }
      return out;
    }
    var summaryText = function (r, st) { return ["Appointment request summary", "Business: " + CFG.name, "Reference: " + r.ref, "Service: " + r.service, "Preferred time: " + r.dateLabel + " at " + r.time, "Name: " + r.name, "Phone: " + r.phone, "Email: " + r.email, r.note ? "Notes: " + r.note : "", "Status: " + st].filter(Boolean).join("\n"); };
    function startBooking() { ensureContact(showForm); }
    async function showForm() {
      await bot(live() ? "Please choose a service, date and time. I will send this as a request to the " + T + ". It is not a booking until the " + T + " confirms it." : "Please choose a service, date and time. I will prepare a summary for you to send. This does not book anything, and nothing is sent to the " + T + " until you press the email button.");
      var c = document.createElement("form"); c.className = "card"; c.noValidate = true;
      c.innerHTML = '<h3>' + (live() ? "Appointment request" : "Appointment request summary") + '</h3><label>Service<select name="svc"></select></label>'
        + '<div class="row"><label>Date<input type="date" name="date" required></label><label>Time<select name="time" required></select></label></div>'
        + '<label>Notes (optional)<textarea name="note" maxlength="300" placeholder="Anything we should know?"></textarea></label>'
        + (live() ? '<p class="hn">Your details are sent to the ' + T + ' only to handle this request.</p>' : "")
        + '<p class="e" role="alert"></p><button class="btn" type="submit">' + (live() ? "Send request" : "Create summary") + '</button>';
      var f = c.elements;
      CFG.services.forEach(function (s) { f.svc.add(new Option(s.n + " (" + s.p + ")", s.n)); });
      f.date.min = ymd(new Date());
      var fillTimes = function () {
        f.time.innerHTML = ""; var sl = slotsFor(f.date.value);
        if (!f.date.value) f.time.add(new Option("Pick a date first", ""));
        else if (!sl.length) f.time.add(new Option("No slots, choose another day", ""));
        else { f.time.add(new Option("Select a time", "")); sl.forEach(function (t) { var l = h12(Math.floor(t / 60), t % 60); f.time.add(new Option(l, l)); }); }
      };
      fillTimes(); f.date.onchange = fillTimes;
      c.onsubmit = async function (ev) {
        ev.preventDefault(); var err = c.querySelector(".e");
        if (!f.date.value || f.date.value < f.date.min) { err.textContent = "Choose today or a future date."; return; }
        if (!f.time.value) { err.textContent = slotsFor(f.date.value).length ? "Choose a time." : "We are closed or fully past on that day. Choose another date."; return; }
        err.textContent = ""; Array.prototype.forEach.call(f, function (x) { x.disabled = true; });
        var p = f.date.value.split("-").map(Number);
        var rec = { ref: "A" + Math.random().toString(36).slice(2, 7).toUpperCase(), service: f.svc.value, date: f.date.value, dateLabel: DAYS[new Date(p[0], p[1] - 1, p[2]).getDay()] + ", " + p[2] + "/" + p[1] + "/" + p[0], time: f.time.value, note: f.note.value.trim(), name: lead.name, email: lead.email, phone: lead.phone, at: new Date().toISOString() };
        var res = null, sendErr = false;
        if (live()) { try { res = await post(CFG.api.appointments, rec); if (!res || !res.status) throw new Error("Bad reply"); if (res.ref) rec.ref = String(res.ref).slice(0, 20); } catch (e) { sendErr = true; } }
        var confirmed = !!res && res.status === "confirmed";
        await bot(!live() ? "Your request summary is ready. It has NOT been sent and nothing is booked. Use the buttons on the card to email it to the " + T + ", or call {phone}." : sendErr ? "I could not send your request to the " + T + ", so it was NOT received. Please try again later or call {phone} to book." : confirmed ? "The " + T + "'s booking system has confirmed this appointment." : "Your request was received by the " + T + "'s system. It is not a confirmed booking yet: the " + T + " must review and confirm it.");
        var stt = !live() ? "Prepared by the visitor. Not sent and not booked." : sendErr ? "Not sent. Not booked." : confirmed ? "Confirmed by the " + T + "'s booking system." : "Received by the " + T + "'s system. Not booked until the " + T + " confirms.";
        var card = document.createElement("div"); card.className = "card"; card.innerHTML = '<div class="ref"></div><dl class="sum"></dl>';
        card.querySelector(".ref").textContent = (live() ? "Reference " : "Summary ") + rec.ref;
        [["Service", rec.service], ["When", rec.dateLabel + " at " + rec.time], ["Name", rec.name], ["Phone", rec.phone], ["Email", rec.email], ["Status", stt]].forEach(function (r) { var dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = r[0]; dd.textContent = r[1]; card.querySelector(".sum").append(dt, dd); });
        var acts = document.createElement("div"); acts.className = "acts";
        var cp = document.createElement("button"); cp.type = "button"; cp.className = "ghost"; cp.textContent = "Copy summary";
        cp.onclick = async function () { var t = summaryText(rec, stt); if (await copyText(t)) cp.textContent = "Copied"; else bot("Your browser blocked copying. Here is the summary:\n\n" + t, 0); };
        acts.append(cp);
        if (CFG.email) { var em = document.createElement("a"); em.className = "ghost" + (live() ? "" : " pri"); em.textContent = "Email summary to the " + T; em.href = "mailto:" + CFG.email + "?subject=" + encodeURIComponent("Appointment request " + rec.ref) + "&body=" + encodeURIComponent(summaryText(rec, stt)); acts.append(em); }
        card.append(acts);
        var hn = document.createElement("p"); hn.className = "hn"; hn.textContent = "The email button opens a draft in your email app. Nothing is sent until you press send."; card.append(hn);
        transcript.push({ c: "bot", t: summaryText(rec, stt) }); saveSession(); log.append(card); scroll();
        await bot(!live() ? "To book a visit, send the summary to the " + T + " or call {phone}." : sendErr ? "Nothing was sent. To book a visit, please call {phone}." : confirmed ? "Keep your reference handy if you need to change anything, or call {phone}." : "Please wait for the " + T + " to confirm before relying on this time. To change or cancel, quote your reference or call {phone}.");
        MAIN();
      };
      log.append(c); scroll(); f.date.focus({ preventScroll: true });
    }

    /* ---- input, start, reset ---- */
    form.addEventListener("submit", async function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) return; inp.value = "";
      log.querySelectorAll(".chips").forEach(function (x) { x.remove(); });
      me(v); if (flow) await handleFlow(v); else await answer(v);
    });
    async function start(fresh) {
      started = true; log.innerHTML = ""; flow = null; lead = { name: "", email: "", phone: "" }; hist.length = 0; transcript = [];
      var s = fresh ? null : sess.get();
      if (s && Array.isArray(s.t) && s.t.length) {
        transcript = s.t; lead = s.lead || lead; (s.hist || []).forEach(function (x) { hist.push(x); });
        transcript.forEach(function (m) { var d = document.createElement("div"); d.className = "msg " + m.c; d.textContent = m.t; log.append(d); });
        var n = document.createElement("div"); n.className = "note"; n.textContent = "Earlier messages restored from this browser session. Forms and cards are not restored."; log.append(n); scroll();
        return MAIN();
      }
      await bot(live() ? CFG.welcomeLive : CFG.welcome, 700); MAIN();
    }
    var resetBtn = q('[data-a="reset"]'), resetTimer = null;
    function resetChat() {
      if (transcript.length < 3 || resetBtn.dataset.arm) { clearTimeout(resetTimer); delete resetBtn.dataset.arm; resetBtn.textContent = "Reset"; sess.clear(); start(true); return; }
      resetBtn.dataset.arm = "1"; resetBtn.textContent = "Tap again";
      resetTimer = setTimeout(function () { delete resetBtn.dataset.arm; resetBtn.textContent = "Reset"; }, 3500);
    }

    /* ---- open / close ---- */
    function open(noFocus) {
      if (isOpen) return; isOpen = true; panel.hidden = false; W.classList.add("open"); launcher.setAttribute("aria-expanded", "true");
      launcher.setAttribute("aria-label", "Close chat"); renderHeader();
      if (!started) start(); else saveSession();
      if (!noFocus) setTimeout(function () { inp.focus({ preventScroll: true }); }, 50);
      scroll();
    }
    function close() {
      if (!isOpen) return; isOpen = false; panel.hidden = true; sheet.hidden = true; W.classList.remove("open"); launcher.setAttribute("aria-expanded", "false");
      launcher.setAttribute("aria-label", CFG.launcherLabel); saveSession(); launcher.focus({ preventScroll: true });
    }
    var toggle = function () { isOpen ? close() : open(); };
    launcher.addEventListener("click", toggle);
    panel.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-a]"); if (!a) return; var x = a.dataset.a;
      if (x === "close") close(); else if (x === "reset") resetChat();
      else if (x === "info") { renderInfo(); sheet.hidden = false; } else if (x === "infoclose") sheet.hidden = true;
    });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!sheet.hidden) sheet.hidden = true; else close(); } });

    renderHeader(); renderInfo();
    var prev = sess.get();
    window.HarborChat = { version: VERSION, open: function () { open(); }, close: close, toggle: toggle, reset: function () { sess.clear(); if (isOpen) start(true); else started = false; }, isOpen: function () { return isOpen; }, config: CFG,
      destroy: function () { host.remove(); delete window.HarborChat; window.__harborChatLoaded = false; } };
    try { window.dispatchEvent(new CustomEvent("harborchat:ready")); } catch (e) {}
    if (CFG.autoOpen || (prev && prev.o)) open(true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true }); else boot();
})();

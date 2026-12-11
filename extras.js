/* VenusLuxe extras: dark mode (shop + admin), language, currency, login popups. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var get = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var isAdmin = /admin\.html/i.test(location.pathname);

  /* ---------- Dark mode ---------- */
  var css = document.createElement("style");
  css.textContent =
    'html[data-theme=dark]{color-scheme:dark;--bg:#150d19;--surface:#21152a;--ink:#f1e9f4;--muted:#b6a9bc;--line:#3b2a46;--brand:#d9a8e0;--brand-soft:#35203e;--accent:#e24a82;--accent-dark:#c4245c;--ok:#4cc38a;--error:#ff7b72;--lift:0 10px 28px rgba(0,0,0,.5)}' +
    'html[data-theme=dark] img{opacity:.92}' +
    '.vlx-bar{display:inline-flex;gap:6px;align-items:center;margin-left:10px}' +
    '.vlx-bar select,.vlx-bar button{background:rgba(255,255,255,.12);color:inherit;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:3px 8px;font-size:13px;min-height:28px}' +
    '.vlx-bar select option{color:#1e1222}' +
    '.vlx-float{position:fixed;right:10px;bottom:84px;z-index:40;background:var(--brand-dark,#2a0b30);color:#fff;padding:6px;border-radius:999px;margin:0}' +
    '.vlx-modal{position:fixed;inset:0;z-index:200;background:rgba(10,4,14,.6);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.vlx-box{background:var(--surface,#fff);color:var(--ink,#1e1222);border-radius:18px;max-width:400px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);position:relative}' +
    '.vlx-box h2{margin:0 0 8px}.vlx-box p{margin:0 auto 16px}.vlx-box .btn{width:100%;margin-top:8px}' +
    '.vlx-x{position:absolute;right:10px;top:8px;background:none;border:0;font-size:26px;line-height:1;color:var(--muted,#666)}';
  document.head.appendChild(css);

  var theme = get("vl-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    var b = $("#vlxTheme"); if (b) { b.textContent = theme === "dark" ? "\u2600" : "\u263E"; b.setAttribute("aria-label", theme === "dark" ? "Light mode" : "Dark mode"); }
  }
  applyTheme();

  /* ---------- Language ---------- */
  var T = {
    "Sign in": ["ግባ", "登录"], "Create account": ["መለያ ክፈት", "创建账户"],
    "Cart": ["ጋሪ", "购物车"], "Wishlist": ["የምኞት ዝርዝር", "心愿单"], "Account": ["መለያ", "账户"],
    "Home": ["መነሻ", "首页"], "Categories": ["ምድቦች", "分类"], "Chat": ["ውይይት", "聊天"],
    "Search": ["ፈልግ", "搜索"], "Search products": ["ምርቶችን ፈልግ", "搜索商品"],
    "Search hair, phones, dresses": ["ፀጉር፣ ስልክ፣ ቀሚስ ፈልግ", "搜索假发、手机、裙子"],
    "Chat with the owner": ["ከባለቤቱ ጋር ይወያዩ", "联系店主"], "Chat with owner": ["ከባለቤቱ ጋር ይወያዩ", "联系店主"],
    "How ordering works": ["ትዕዛዝ እንዴት ይሰራል", "订购流程"], "Skip to content": ["ወደ ይዘት ዝለል", "跳到内容"],
    "Added to cart": ["ወደ ጋሪ ተጨምሯል", "已加入购物车"], "View cart": ["ጋሪን እይ", "查看购物车"],
    "Add to cart": ["ወደ ጋሪ ጨምር", "加入购物车"], "Sold out": ["ተሸጧል", "已售罄"],
    "Subtotal": ["ድምር", "小计"], "Signed in": ["ገብተዋል", "已登录"], "Signed out": ["ወጥተዋል", "已退出"],
    "Welcome to VenusLuxe": ["እንኳን ወደ VenusLuxe በደህና መጡ", "欢迎来到 VenusLuxe"],
    "Sign in to save your cart, wishlist and orders.": ["ጋሪዎን፣ ምኞቶችዎን እና ትዕዛዞችዎን ለማስቀመጥ ይግቡ።", "登录后可保存购物车、心愿单和订单。"],
    "Sign in to add items to your cart": ["ወደ ጋሪ ለመጨመር ይግቡ", "请先登录再加入购物车"],
    "Please sign in or create an account to continue shopping.": ["ለመቀጠል እባክዎ ይግቡ ወይም መለያ ይክፈቱ።", "请登录或创建账户以继续购物。"],
    "Continue with Google": ["በGoogle ቀጥል", "使用 Google 继续"], "Continue browsing": ["ማሰስ ቀጥል", "继续浏览"],
    "Language": ["ቋንቋ", "语言"], "Currency": ["ምንዛሬ", "货币"],
    "Dark mode": ["ጨለማ ገጽታ", "深色模式"], "Light mode": ["ብሩህ ገጽታ", "浅色模式"],
    "One seller. Export enquiries answered by the owner.": ["አንድ ሻጭ። የኤክስፖርት ጥያቄዎች በባለቤቱ ይመለሳሉ።", "单一卖家，出口咨询由店主直接回复。"],
    "Shop human hair": ["የሰው ፀጉር ግዛ", "选购真人发"], "Shop phones": ["ስልኮችን ግዛ", "选购手机"],
    "Human hair, by length and colour": ["የሰው ፀጉር በርዝመት እና ቀለም", "真人发，按长度和颜色选择"],
    "Phones and electronics": ["ስልኮች እና ኤሌክትሮኒክስ", "手机和电子产品"]
  };
  var langs = { en: "English", am: "አማርኛ", zh: "中文" }, li = { am: 0, zh: 1 };
  var lang = get("vl-lang", "en"), orig = new WeakMap();
  function tr(s) { var e = T[s.trim()]; return e && li[lang] != null ? s.replace(s.trim(), e[li[lang]]) : null; }
  function walk(n) {
    if (n.nodeType === 3) {
      var o = orig.has(n) ? orig.get(n) : n.nodeValue, t = lang === "en" ? o : tr(o);
      if (!orig.has(n) && t === null) return;
      if (!orig.has(n)) orig.set(n, o);
      if (t !== null && n.nodeValue !== t) n.nodeValue = t;
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) {
      ["placeholder", "aria-label"].forEach(function (a) {
        var v = n.getAttribute(a); if (!v) return;
        var k = "_o" + a, ov = n[k] || v, t = lang === "en" ? ov : tr(ov);
        if (t !== null && t !== v) { n[k] = ov; n.setAttribute(a, t); }
      });
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
    }
  }
  var busy = false;
  function translateAll() {
    document.documentElement.lang = lang;
    busy = true; walk(document.body); busy = false;
  }
  if (!isAdmin) new MutationObserver(function (m) {
    if (busy) return; busy = true;
    m.forEach(function (r) { r.addedNodes.forEach(walk); if (r.type === "characterData") walk(r.target); });
    busy = false;
  }).observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });

  /* ---------- Currency (rates are estimates: edit FALLBACK or let the live rate load) ---------- */
  var FALLBACK = { USD: 1, ETB: 155, CNY: 7.2 }, SYM = { USD: "$", ETB: "Br ", CNY: "\u00A5" };
  var cur = get("vl-cur", "USD"), rates = FALLBACK;
  try { rates = Object.assign({}, FALLBACK, JSON.parse(get("vl-rates", "{}"))); } catch (e) {}
  window.VL_FX = {
    money: function (n) {
      var v = Number(n) * (rates[cur] || 1);
      return SYM[cur] + v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: cur === "USD" ? 2 : 0 });
    }
  };
  if (!isAdmin && window.fetch) fetch("https://open.er-api.com/v6/latest/USD").then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.rates && j.rates.ETB && j.rates.CNY) { set("vl-rates", JSON.stringify({ ETB: j.rates.ETB, CNY: j.rates.CNY })); }
  }).catch(function () {});

  /* ---------- Controls ---------- */
  function sel(id, label, opts, val, onch) {
    var s = document.createElement("select"); s.id = id; s.setAttribute("aria-label", label);
    Object.keys(opts).forEach(function (k) { var o = new Option(opts[k], k); if (k === val) o.selected = true; s.appendChild(o); });
    s.onchange = function () { onch(s.value); }; return s;
  }
  function addControls() {
    var bar = document.createElement("span"); bar.className = "vlx-bar";
    var b = document.createElement("button"); b.type = "button"; b.id = "vlxTheme";
    b.onclick = function () { theme = theme === "dark" ? "light" : "dark"; set("vl-theme", theme); applyTheme(); };
    bar.appendChild(b);
    if (!isAdmin) {
      bar.appendChild(sel("vlxLang", "Language", langs, lang, function (v) { lang = v; set("vl-lang", v); translateAll(); }));
      bar.appendChild(sel("vlxCur", "Currency", { USD: "USD $", ETB: "ETB Br", CNY: "CNY \u00A5" }, cur, function (v) { set("vl-cur", v); location.reload(); }));
    }
    var host = isAdmin ? $("header.top") : $(".topstrip .wrap");
    if (host) host.appendChild(bar); else { bar.classList.add("vlx-float"); document.body.appendChild(bar); }
    applyTheme();
  }

  /* ---------- Login popup (shop only) ---------- */
  function closePop() { var m = $("#vlxLogin"); if (m) m.remove(); }
  function openPop(gate) {
    if (isAdmin || $("#vlxLogin")) return;
    var m = document.createElement("div"); m.className = "vlx-modal"; m.id = "vlxLogin";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="vlx-box"><button class="vlx-x" type="button" aria-label="Close">\u00D7</button>' +
      '<h2>' + (gate ? "Sign in to add items to your cart" : "Welcome to VenusLuxe") + '</h2>' +
      '<p class="muted">' + (gate ? "Please sign in or create an account to continue shopping." : "Sign in to save your cart, wishlist and orders.") + '</p>' +
      '<button class="btn" type="button" data-m="login">Sign in</button>' +
      '<button class="btn alt" type="button" data-m="register">Create account</button>' +
      '<button class="btn alt" type="button" data-m="google">Continue with Google</button>' +
      '<p style="margin:14px 0 0"><button class="link-btn" type="button" data-m="close">Continue browsing</button></p></div>';
    m.onclick = function (e) {
      var t = e.target, k = t.dataset && t.dataset.m;
      if (t === m || t.classList.contains("vlx-x") || k === "close") return closePop();
      if (k === "login" || k === "register") { closePop(); window.VL_OPEN_AUTH && VL_OPEN_AUTH(k); }
      if (k === "google" && window.VL_GOOGLE) VL_GOOGLE().then(closePop).catch(function () { closePop(); VL_OPEN_AUTH("login"); });
    };
    document.body.appendChild(m); walk(m); var f = $("button.btn", m); if (f) f.focus();
  }
  window.VL_GATE = function () { openPop(true); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  function init() {
    addControls();
    if (isAdmin) return;
    translateAll();
    var tries = 0, t = setInterval(function () {
      var S = window.VL_STORE; tries++;
      if (window.VL_READY && S && S.auth.status !== "loading") {
        clearInterval(t);
        var seen = false; try { seen = sessionStorage.getItem("vl-welcome"); } catch (e) {}
        if (!S.signedIn() && !seen) { try { sessionStorage.setItem("vl-welcome", "1"); } catch (e) {} openPop(false); }
      } else if (tries > 40) clearInterval(t);
    }, 150);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

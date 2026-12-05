/* Routing and interactions. */
(function () {
  const CFG = window.VL_CONFIG, CATS = window.VL_CATEGORIES, PRODUCTS = window.VL_PRODUCTS;
  const S = window.VL_STORE, P = window.VL_PAGES, art = window.VL_ART;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const app = $("#app"), drawer = $("#drawer"), drawerBody = $("#drawerBody"), overlay = $("#overlay");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  const freshFilters = keep => Object.assign({ cat: "", q: "", types: [], min: "", max: "", stock: false, sale: false, bulk: false, sort: "featured", view: "grid" }, keep);
  const state = {
    filters: freshFilters(), limit: 24, homeSort: "featured",
    sel: null, current: null,
    co: { step: 1, form: { name: "", phone: "", email: "", country: "", city: "", address: "", method: "export", notes: "" } },
    authMode: "login", returnTo: "", route: ""
  };
  let slideTimer = null, lastFocus = null, route = "home";

  /* ---------- Navigation ---------- */
  function go(hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  }

  function parse() {
    const h = location.hash.slice(1) || "home";
    const i = h.indexOf("-");
    return i === -1 ? [h, ""] : [h.slice(0, i), h.slice(i + 1)];
  }

  function render(keepScroll) {
    const [name, arg] = parse();
    clearInterval(slideTimer);
    let html, title = "Online store", tab = "";
    route = name;

    if (name === "home") { html = P.home(state); tab = "home"; }
    else if (name === "shop") {
      const cat = CATS.find(c => c.id === arg);
      if (state.filters.cat !== (cat ? cat.id : "")) { state.filters.cat = cat ? cat.id : ""; state.filters.types = []; state.limit = 24; }
      html = P.shop(state.filters, state.limit); title = cat ? cat.name : "All products"; tab = "shop";
    }
    else if (name === "product" && S.find(arg)) {
      const p = S.find(arg);
      if (state.current !== p.id) { state.current = p.id; state.sel = { color: p.colors[0].name, option: p.option ? p.option.values[0] : "", qty: 1 }; S.viewed(p.id); }
      html = P.product(p, state.sel); title = p.name; tab = "shop";
    }
    else if (name === "cart") { html = P.cart(); title = "Your cart"; tab = "cart"; }
    else if (name === "checkout") {
      const u = S.data.user;
      if (u) ["name", "email", "phone", "country"].forEach(k => { if (!state.co.form[k]) state.co.form[k] = u[k] || ""; });
      html = P.checkout(state.co, {}); title = "Checkout"; tab = "cart";
    }
    else if (name === "order") {
      const o = S.data.orders.find(x => x.id === arg);
      if (!o) return go("#account-orders");
      html = P.placed(o); title = "Order " + o.id; tab = "cart";
    }
    else if (name === "wishlist") { html = P.wishlist(); title = "Wishlist"; }
    else if (name === "account") {
      html = S.data.user ? P.account(arg || "overview", {}) : P.auth(state.authMode, {}, {});
      title = S.data.user ? "Your account" : "Sign in"; tab = "account";
    }
    else if (name === "chat") { closeDrawer(); html = P.chatPage(); title = "Chat with the owner"; tab = "chat"; }
    else if (name === "help") { html = P.help(); title = "How ordering works"; }
    else { html = `<div class="wrap">${P.empty("Page not found", "That page does not exist.", "#home", "Go to the home page")}</div>`; }

    app.innerHTML = html;
    document.title = title + " | " + CFG.brand;
    $("#suggest").hidden = true;
    $(".fab").hidden = name === "chat" || name === "checkout";
    $$(".tabbar [data-tab]").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
    const catId = name === "shop" ? arg : name === "product" && S.find(arg) ? S.find(arg).cat : null;
    $$("#catbar a").forEach(a => a.classList.toggle("on", a.dataset.cat === catId));
    const on = $("#catbar a.on");
    if (on) on.parentElement.scrollLeft = on.offsetLeft - 40;

    if (!keepScroll) {
      window.scrollTo(0, 0);
      app.classList.remove("page-enter"); void app.offsetWidth; app.classList.add("page-enter");
    }
    if (name === "home") startSlider();
    if (name === "product") bindZoom();
    scrollChats();
  }

  /* Re-draw the current page without jumping or animating. */
  function refresh() {
    const y = window.scrollY;
    app.classList.remove("page-enter");
    render(true);
    window.scrollTo(0, y);
  }

  window.addEventListener("hashchange", () => { closeDrawer(); render(); });

  /* ---------- Badges, toast, drawer ---------- */
  function updateChrome(bump) {
    const counts = { cart: S.count(), wish: S.data.wishlist.length };
    $$("[data-count]").forEach(b => {
      const n = counts[b.dataset.count], changed = b.textContent !== String(n);
      b.textContent = n; b.hidden = !n;
      if (changed && bump !== false && n) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    });
    $("#accountLabel").textContent = S.data.user ? S.data.user.name.split(" ")[0] : "Sign in";
  }
  document.addEventListener("vl:change", () => updateChrome());

  function toast(msg, linkText, href) {
    const t = document.createElement("div");
    t.className = "toast";
    t.append(msg);
    if (href) { const a = document.createElement("a"); a.href = href; a.textContent = linkText; t.append(a); }
    const box = $("#toasts");
    box.append(t);
    while (box.children.length > 2) box.firstChild.remove();
    setTimeout(() => t.remove(), 3200);
  }

  function openDrawer(title, html, opts) {
    opts = opts || {};
    if (drawer.hidden) lastFocus = document.activeElement;
    $("#drawerTitle").textContent = title;
    drawerBody.innerHTML = html;
    drawerBody.toggleAttribute("data-chat-host", !!opts.chat);
    drawer.classList.toggle("left", !!opts.left);
    drawer.hidden = overlay.hidden = false;
    document.body.style.overflow = "hidden";
    document.body.classList.add("drawer-open");
    $('[data-action="close-drawer"]', drawer).focus();
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.hidden = overlay.hidden = true;
    drawerBody.innerHTML = "";
    drawerBody.removeAttribute("data-chat-host");
    document.body.style.overflow = "";
    document.body.classList.remove("drawer-open");
    const side = $("#sidebar");
    if (side) side.innerHTML = P.filterForm(state.filters);
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
  }
  overlay.addEventListener("click", closeDrawer);

  function confirmBox(title, text, yes, onYes) {
    openDrawer(title, `<p>${P.esc(text)}</p><div class="share-row"><button type="button" class="btn" id="confirmYes">${P.esc(yes)}</button><button type="button" class="btn alt" data-action="close-drawer">Keep it</button></div>`);
    $("#confirmYes").addEventListener("click", () => { closeDrawer(); onYes(); });
  }

  /* ---------- Chat ---------- */
  function grow(t) {
    t.style.height = "46px";
    if (t.value) t.style.height = Math.min(t.scrollHeight + 3, 170) + "px";
  }
  function scrollChats() { $$("[data-msgs]").forEach(m => m.scrollTop = m.scrollHeight); }

  function openChat(draft) {
    if (route === "chat") {
      const t = $("[data-compose] textarea", app);
      if (draft) t.value = draft;
      grow(t); t.focus();
      return;
    }
    openDrawer("Chat with the owner", P.chat(draft), { chat: true });
    scrollChats();
    if (draft) { const t = $("[data-compose] textarea", drawerBody); grow(t); t.focus(); }
  }

  const exportDraft = (country, items, qty, ship) =>
    ["Hello, I'd like an export quote.", "Destination: " + (country || "(country)"), "Products: " + (items || "(products)"), "Quantity: " + (qty || "(quantity)"), ship ? "Shipping: " + ship : ""].filter(Boolean).join("\n");

  /* ---------- Home slider ---------- */
  function startSlider() {
    const el = $("#slides");
    if (!el) return;
    const box = el.parentElement, dots = $$(".dot", box);
    el.addEventListener("scroll", () => {
      const i = Math.round(el.scrollLeft / el.clientWidth);
      dots.forEach((d, n) => d.classList.toggle("on", n === i));
    }, { passive: true });
    const stop = () => clearInterval(slideTimer);
    box.addEventListener("pointerenter", stop);
    box.addEventListener("pointerdown", stop);
    box.addEventListener("focusin", stop);
    if (!calm.matches) slideTimer = setInterval(() => { if (!document.hidden) moveSlide(1); }, 6000);
  }
  function moveSlide(dir, to) {
    const el = $("#slides");
    if (!el) return;
    const n = el.children.length;
    const i = to != null ? to : (Math.round(el.scrollLeft / el.clientWidth) + dir + n) % n;
    el.scrollTo({ left: i * el.clientWidth, behavior: calm.matches ? "auto" : "smooth" });
  }

  /* ---------- Product zoom ---------- */
  function bindZoom() {
    const box = $("#mainPic");
    if (!box) return;
    const aim = e => {
      const r = box.getBoundingClientRect(), pic = box.firstElementChild;
      pic.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    };
    box.addEventListener("pointermove", e => { aim(e); if (e.pointerType === "mouse") box.classList.add("zoom"); });
    box.addEventListener("pointerleave", () => box.classList.remove("zoom"));
    box.addEventListener("click", e => { if (e.pointerType !== "mouse") { aim(e); box.classList.toggle("zoom"); } });
  }

  /* ---------- Cart helpers ---------- */
  function fly(source) {
    if (!source || calm.matches || !source.animate) return;
    const target = getComputedStyle($(".tabbar")).display === "none" ? $("#headerCart") : $("#tabCart");
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement("div");
    f.className = "flyer";
    f.innerHTML = source.innerHTML;
    const size = Math.min(a.width, 160);
    Object.assign(f.style, { left: a.left + "px", top: a.top + "px", width: size + "px", height: size + "px" });
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - size / 2, dy = b.top + b.height / 2 - a.top - size / 2;
    f.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: .4 }], { duration: 600, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => f.remove();
  }

  function addToCart(id, color, option, qty, source) {
    if (!S.add(id, color, option, qty)) return toast("This item is sold out.");
    fly(source);
    toast("Added to cart", "View cart", "#cart");
  }

  /* ---------- Shop helpers ---------- */
  const filterRoot = () => drawer.hidden ? $("#sidebar") : $(".filters", drawerBody) ? drawerBody : $("#sidebar");
  function refreshResults() {
    const r = $("#results");
    if (r) r.innerHTML = P.results(state.filters, state.limit);
    const done = $("#showResults");
    if (done) done.textContent = `Show ${P.filtered(state.filters).length} products`;
  }
  function refreshFilterForms() {
    const side = $("#sidebar");
    if (side) side.innerHTML = P.filterForm(state.filters);
    const inDrawer = $("#drawerFilters");
    if (inDrawer) inDrawer.innerHTML = P.filterForm(state.filters);
  }
  function setSort(sort) {
    state.filters.sort = sort;
    $$(".sort-btns button").forEach(b => b.classList.toggle("on", b.dataset.sort === sort));
    $$(".sort-select").forEach(s => s.value = sort);
    refreshResults();
  }

  function copy(text) {
    const fallback = () => {
      const t = document.createElement("textarea");
      t.value = text; document.body.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* blocked */ }
      t.remove();
      toast(ok ? "Message copied" : "Copying is blocked here");
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("Message copied"), fallback);
    else fallback();
  }

  /* ---------- Click actions ---------- */
  const actions = {
    skip: () => app.focus(),
    "close-drawer": closeDrawer,
    "open-categories": () => openDrawer("Categories", `<nav class="menu-list"><a href="#shop">${art("handbag", "#6b2464")}All products</a>${CATS.map(c => `<a href="#shop-${c.id}">${P.photoOr(c.id, art(c.art, "#6b2464"))}${P.esc(c.name)}</a>`).join("")}</nav>`, { left: true }),
    "open-chat": () => openChat(),
    "open-filters": () => openDrawer("Filters", `<div id="drawerFilters">${P.filterForm(state.filters)}</div><button type="button" class="btn block" id="showResults" data-action="close-drawer" style="margin-top:12px">Show ${P.filtered(state.filters).length} products</button>`, { left: true }),

    wish(el) {
      const id = el.dataset.id, on = S.toggleWish(id);
      $$(`[data-action="wish"][data-id="${id}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      toast(on ? "Saved to wishlist" : "Removed from wishlist", on ? "View" : "", on ? "#wishlist" : "");
      if (!on && (route === "wishlist" || location.hash === "#account-wishlist")) refresh();
    },
    "quick-add": el => addToCart(el.dataset.id, null, null, 1, $(".p-pic", el.closest(".p-card"))),

    slide: el => { clearInterval(slideTimer); moveSlide(Number(el.dataset.dir)); },
    "slide-to": el => { clearInterval(slideTimer); moveSlide(0, Number(el.dataset.i)); },
    "home-sort"(el) {
      state.homeSort = el.dataset.sort;
      $$('[data-action="home-sort"]').forEach(b => b.classList.toggle("on", b === el));
      $("#homeGrid").innerHTML = P.grid(P.sortList(PRODUCTS.slice(), state.homeSort).slice(0, 10));
    },

    sort: el => setSort(el.dataset.sort),
    view(el) {
      state.filters.view = el.dataset.view;
      $$('[data-action="view"]').forEach(b => b.classList.toggle("on", b === el));
      refreshResults();
    },
    "load-more": () => { state.limit += 24; refreshResults(); },
    price(el) { state.filters.min = el.dataset.min; state.filters.max = el.dataset.max; refreshFilterForms(); refreshResults(); },
    "drop-filter"(el) {
      const f = state.filters, k = el.dataset.key;
      if (k === "q") { f.q = ""; $("#searchInput").value = ""; }
      else if (k === "type") f.types = f.types.filter(t => t !== el.dataset.val);
      else if (k === "price") f.min = f.max = "";
      else f[k] = false;
      refreshFilterForms(); refreshResults();
    },
    "clear-filters"() {
      const { cat, sort, view } = state.filters;
      state.filters = freshFilters({ cat, sort, view });
      $("#searchInput").value = "";
      refreshFilterForms(); refreshResults();
    },

    color(el) {
      const p = S.find(state.current), name = el.dataset.color;
      state.sel.color = name;
      $("#mainPic").innerHTML = P.pic(p, name, true);
      $("#colorName").textContent = name;
      $$('[data-action="color"]').forEach(b => { const on = b.dataset.color === name; b.classList.toggle("on", on); if (b.classList.contains("swatch")) b.setAttribute("aria-pressed", on); });
    },
    option(el) {
      const p = S.find(state.current);
      state.sel.option = el.dataset.value;
      $$('[data-action="option"]').forEach(b => { b.classList.toggle("on", b === el); b.setAttribute("aria-pressed", b === el); });
      const unit = S.unitPrice(p, state.sel.option);
      $("#pdpPrice").textContent = P.money(unit);
      const was = $("#pdpWas");
      if (was) was.hidden = unit !== p.price;
    },
    "pdp-qty"(el) {
      state.sel.qty = Math.max(1, Math.min(999, state.sel.qty + Number(el.dataset.d)));
      $("#pdpQty").value = state.sel.qty;
    },
    "pdp-add": () => addToCart(state.current, state.sel.color, state.sel.option, state.sel.qty, $("#mainPic")),
    "pdp-buy"() {
      if (S.add(state.current, state.sel.color, state.sel.option, state.sel.qty)) { state.co.step = 1; go("#checkout"); }
    },
    tab(el) {
      $$('[data-action="tab"]').forEach(b => { b.classList.toggle("on", b === el); b.setAttribute("aria-selected", b === el); });
      $$("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== el.dataset.tab);
    },
    "ask-export"(el) {
      const p = S.find(el.dataset.id);
      openChat(exportDraft(S.data.user && S.data.user.country, `${p.name} (${p.colors.length > 1 ? state.sel.color : ""}${state.sel.option ? ", " + state.sel.option : ""})`, Math.max(p.exportMin, state.sel.qty)));
    },
    "ask-product": el => openChat(`Hello, I have a question about the ${S.find(el.dataset.id).name}: `),

    "line-qty"(el) {
      const key = el.closest(".line").dataset.key, l = S.data.cart.find(x => x.key === key);
      S.setQty(key, l.qty + Number(el.dataset.d)); refresh();
    },
    "to-waitlist"(el) { S.move("cart", "waitlist", el.closest(".line").dataset.key); refresh(); toast("Saved to pay later"); },
    "to-cart"(el) { S.move("waitlist", "cart", el.closest(".line").dataset.key); refresh(); toast("Moved to cart"); },
    remove(el) {
      const row = el.closest(".line"), list = el.dataset.list;
      row.classList.add("leaving");
      setTimeout(() => { S.remove(list, row.dataset.key); refresh(); toast("Removed"); }, calm.matches ? 0 : 240);
    },

    "co-back"() { readCheckout(); state.co.step--; refresh(); window.scrollTo(0, 0); },
    "use-address"(el) {
      const a = S.data.addresses[Number(el.dataset.i)];
      readCheckout();
      Object.assign(state.co.form, { phone: a.phone, country: a.country, city: a.city, address: a.address });
      refresh();
    },
    copy: el => copy(el.dataset.text),

    "auth-mode"(el) { state.authMode = el.dataset.mode; refresh(); },
    "show-pw"(el) {
      const input = el.previousElementSibling, show = input.type === "password";
      input.type = show ? "text" : "password";
      el.textContent = show ? "Hide" : "Show";
      el.setAttribute("aria-pressed", show);
    },
    forgot: () => toast("Password reset needs a server. It is not part of this preview."),
    "sign-out"() { S.signOut(); state.authMode = "login"; go("#account"); toast("Signed out"); },
    "del-address"(el) { S.data.addresses.splice(Number(el.dataset.i), 1); S.save(); refresh(); },
    "clear-data": () => confirmBox("Delete your data?", "This removes your cart, wishlist, orders, addresses and messages from this device.", "Delete data", () => { S.clearAll(); go("#home"); toast("Data deleted"); }),
    reorder(el) {
      const o = S.data.orders.find(x => x.id === el.dataset.id);
      const added = o.items.filter(i => S.add(i.id, i.color, i.option, i.qty)).length;
      if (added) go("#cart"); else toast("Those items are not available now.");
    },
    "cancel-order": el => confirmBox("Cancel this order?", `Order ${el.dataset.id} will be marked as cancelled. If you already sent it to the owner, tell them too.`, "Cancel order", () => { S.cancelOrder(el.dataset.id); refresh(); toast("Order cancelled"); }),

    "quick-msg"(el) {
      const t = $("[data-compose] textarea", el.closest(".chat"));
      t.value = el.textContent; grow(t); t.focus();
    }
  };

  document.addEventListener("click", e => {
    if (!e.target.closest("#searchForm")) $("#suggest").hidden = true;

    const act = e.target.closest("[data-action]");
    const link = e.target.closest('a[href^="#"]');
    if (act && actions[act.dataset.action]) {
      actions[act.dataset.action](act, e);
      return;
    }
    if (!link || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const href = link.getAttribute("href");
    if (href.startsWith("#shop")) {
      const { sort, view } = state.filters;
      state.filters = freshFilters({ cat: state.filters.cat, sort, view, sale: link.dataset.action === "show-sale" });
      state.limit = 24;
      $("#searchInput").value = "";
    }
    if (href === "#checkout" && route === "cart") state.co.step = 1;
    if (href === "#account" && route === "checkout") state.returnTo = "#checkout";
    closeDrawer();
    go(href);
  });

  /* ---------- Inputs ---------- */
  document.addEventListener("change", e => {
    const el = e.target, key = el.dataset.filter;
    if (key) {
      const f = state.filters;
      if (key === "sort") return setSort(el.value);
      if (key === "type") f.types = el.checked ? f.types.concat(el.value) : f.types.filter(t => t !== el.value);
      else if (key === "min" || key === "max") {
        f[key] = el.value === "" ? "" : String(Math.max(0, Number(el.value)));
        $$('[data-action="price"]', filterRoot()).forEach(b => b.classList.remove("on"));
      }
      else f[key] = el.checked;
      state.limit = 24;
      refreshResults();
      return;
    }
    if (el.hasAttribute("data-qty")) { S.setQty(el.closest(".line").dataset.key, Number(el.value)); refresh(); }
    if (el.id === "pdpQty") { state.sel.qty = Math.max(1, Math.min(999, Math.round(Number(el.value)) || 1)); el.value = state.sel.qty; }
  });

  const searchInput = $("#searchInput"), suggest = $("#suggest");
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim(), cat = $("#searchCat").value;
    if (q.length < 2) { suggest.hidden = true; return; }
    const found = PRODUCTS.filter(p => (!cat || p.cat === cat) && P.matches(p, q)).slice(0, 5);
    suggest.innerHTML = found.length
      ? found.map(p => `<a href="#product-${p.id}">${P.pic(p)}<span>${P.esc(p.name)}<br><strong>${P.money(p.price)}</strong></span></a>`).join("")
      : `<p>No match. Press Search to see options.</p>`;
    suggest.hidden = false;
  });

  document.addEventListener("input", e => {
    if (e.target.matches("[data-compose] textarea")) grow(e.target);
    const bad = e.target.closest(".field.bad");
    if (bad) {
      bad.classList.remove("bad");
      e.target.removeAttribute("aria-invalid");
      const msg = bad.querySelector(".err");
      if (msg) msg.remove();
    }
    if (e.target.id !== "f-password" || state.authMode !== "register") return;
    const v = e.target.value;
    const score = [v.length >= 8, /[A-Z]/.test(v) && /[a-z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v) || v.length >= 14].filter(Boolean).length;
    const bar = $("#meter");
    bar.style.width = score * 25 + "%";
    bar.style.background = ["#b3261e", "#b3261e", "#b97d10", "#17704f", "#17704f"][score];
    $("#meterText").textContent = v.length < 8 ? "At least 8 characters." : ["Weak", "Weak", "Fair", "Good", "Strong"][score] + " password.";
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeDrawer(); suggest.hidden = true; }
    if (e.key === "Tab" && !drawer.hidden) {
      const items = $$("a[href], button:not([disabled]), input, select, textarea, summary", drawer).filter(x => x.offsetParent !== null);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.target.matches("[data-compose] textarea")) { e.preventDefault(); e.target.form.requestSubmit(); }
  });

  /* ---------- Forms ---------- */
  const values = form => Object.fromEntries(Array.from(new FormData(form), ([k, v]) => [k, String(v).trim()]));
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const isPhone = v => v.replace(/\D/g, "").length >= 7 && /^[+\d\s()-]+$/.test(v);

  function readCheckout() {
    const form = $("#checkoutForm");
    if (!form) return;
    const v = values(form);
    delete v.agree;
    Object.assign(state.co.form, v);
  }

  function showErrors(html) {
    app.classList.remove("page-enter");
    app.innerHTML = html;
    const bad = $(".field.bad input, .field.bad select", app);
    if (bad) bad.focus();
  }

  function submitCheckout(form) {
    const agreed = !!(form.elements.agree && form.elements.agree.checked);
    readCheckout();
    const f = state.co.form, err = {};
    if (!S.data.cart.length) return refresh();
    if (state.co.step === 1) {
      if (f.name.length < 2) err.name = "Enter your full name.";
      if (!isPhone(f.phone)) err.phone = "Enter a phone number with at least 7 digits.";
      if (f.email && !isEmail(f.email)) err.email = "Check the email address, or leave it empty.";
      if (!f.country) err.country = "Choose your country.";
      if (!f.city) err.city = "Enter your city.";
      if (!f.address) err.address = "Enter a street, area or landmark.";
    }
    if (state.co.step === 3 && !agreed) err.agree = "Tick the box to continue.";
    if (Object.keys(err).length) return showErrors(P.checkout(state.co, err));
    if (state.co.step < 3) { state.co.step++; refresh(); window.scrollTo(0, 0); return; }
    const order = S.placeOrder(Object.assign({}, f));
    state.co.step = 1;
    state.co.form.notes = "";
    go("#order-" + order.id);
  }

  function submitAuth(form) {
    const mode = form.dataset.mode, v = values(form), err = {};
    const password = form.elements.password.value;
    if (!isEmail(v.email)) err.email = "Enter a valid email address.";
    if (password.length < 8) err.password = "Use at least 8 characters.";
    if (mode === "register") {
      if (v.name.length < 2) err.name = "Enter your full name.";
      if (!isPhone(v.phone)) err.phone = "Enter a phone number with at least 7 digits.";
      if (!v.country) err.country = "Choose your country.";
      if (form.elements.confirm.value !== password) err.confirm = "The passwords do not match.";
      if (!form.elements.agree.checked) err.agree = "Accept the terms to continue.";
    }
    delete v.password; delete v.confirm; delete v.agree;
    if (Object.keys(err).length) return showErrors(P.auth(mode, v, err));
    const name = v.name || v.email.split("@")[0].replace(/^./, c => c.toUpperCase());
    S.signIn({ name, email: v.email, phone: v.phone || "", country: v.country || "" });
    toast(mode === "register" ? "Account created (preview)" : "Signed in (preview)");
    const to = state.returnTo || "#account";
    state.returnTo = "";
    go(to);
  }

  document.addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;

    if (form.id === "searchForm") {
      const { sort, view } = state.filters, cat = $("#searchCat").value;
      state.filters = freshFilters({ cat, q: searchInput.value.trim(), sort, view });
      state.limit = 24;
      suggest.hidden = true;
      searchInput.blur();
      return go(cat ? "#shop-" + cat : "#shop");
    }
    if (form.id === "dealForm") {
      const v = values(form);
      if (!v.country) { toast("Choose the destination country first."); return form.elements.country.focus(); }
      return openChat(exportDraft(v.country, v.cat, v.qty));
    }
    if (form.id === "checkoutForm") return submitCheckout(form);
    if (form.id === "authForm") return submitAuth(form);
    if (form.id === "addressForm") {
      const v = values(form), err = {};
      if (!v.label) err.label = "Give this address a name.";
      if (!isPhone(v.phone)) err.phone = "Enter a phone number.";
      if (!v.country) err.country = "Choose a country.";
      if (!v.city) err.city = "Enter a city.";
      if (!v.address) err.address = "Enter the address.";
      if (Object.keys(err).length) {
        $$(".field", form).forEach(f => { const n = $("input, select", f).name; f.classList.toggle("bad", !!err[n]); });
        return toast(Object.values(err)[0]);
      }
      S.data.addresses.push(v); S.save(); refresh(); return toast("Address saved");
    }
    if (form.id === "profileForm") {
      const v = values(form);
      if (v.name.length < 2 || !isEmail(v.email)) return toast("Enter your name and a valid email.");
      S.signIn(v); refresh(); return toast("Changes saved");
    }
    if (form.hasAttribute("data-export")) {
      const v = values(form), box = form.closest(".chat");
      if (!v.country) { toast("Choose the destination country."); return form.elements.country.focus(); }
      const t = $("[data-compose] textarea", box);
      t.value = exportDraft(v.country, v.items, v.qty, v.ship);
      form.closest("details").open = false;
      grow(t);
      return t.focus();
    }
    if (form.hasAttribute("data-compose")) {
      const text = form.elements.text.value.trim();
      if (!text) return;
      S.data.messages.push({ from: "me", text, ts: Date.now() });
      S.save();
      $$("[data-chat-host]").forEach(h => h.innerHTML = P.chat());
      scrollChats();
      toast("Saved. Use a send button to deliver it.");
    }
  });

  /* ---------- Start ---------- */
  $("#searchCat").innerHTML = `<option value="">All</option>` + CATS.map(c => `<option value="${c.id}">${P.esc(c.name)}</option>`).join("");
  $("#catbar").innerHTML = `<a href="#shop" data-cat="">All products</a>` + CATS.map(c => `<a href="#shop-${c.id}" data-cat="${c.id}">${P.esc(c.name)}</a>`).join("");
  $("#footer").innerHTML = P.footer();
  const setNotch = () => { const h = $(".tag-head"); if (h) h.parentElement.style.setProperty("--notch", h.offsetHeight - 9 + "px"); };
  new MutationObserver(setNotch).observe(app, { childList: true });
  window.addEventListener("resize", setNotch);
  updateChrome(false);
  render();
})();

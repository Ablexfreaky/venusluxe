/* Page templates. Each function returns HTML text. */
(function () {
  const CFG = window.VL_CONFIG, CATS = window.VL_CATEGORIES, PRODUCTS = window.VL_PRODUCTS;
  const S = window.VL_STORE, art = window.VL_ART;

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = n => CFG.currencySymbol + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const icon = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const catOf = id => CATS.find(c => c.id === id);
  const colorHex = (p, name) => (p.colors.find(c => c.name === name) || p.colors[0]).hex;
  const pic = (p, color, label) => p.image
    ? `<img src="${esc(p.image)}" alt="${label ? esc(p.name) : ""}" loading="lazy">`
    : art(p.art, colorHex(p, color), label ? p.name : "");
  // A photo from js/photos.js if there is one, otherwise the drawing.
  const photoOr = (key, drawing) => {
    const src = (window.VL_PHOTOS || {})[key];
    return src ? `<img src="${esc(src)}" alt="">` : drawing;
  };
  const off = p => p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;
  const options = (list, sel, first) => (first ? `<option value="">${esc(first)}</option>` : "") + list.map(v => `<option${v === sel ? " selected" : ""}>${esc(v)}</option>`).join("");
  const sampleNote = () => CFG.sampleMode ? `<span class="sample-note">Sample products and prices</span>` : "";

  function heart(p, cls) {
    const on = S.data.wishlist.includes(p.id);
    return `<button type="button" class="${cls || "heart"}${on ? " on" : ""}" data-action="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="Save ${esc(p.name)} to wishlist">${icon("heart")}</button>`;
  }

  function card(p) {
    const d = off(p);
    return `<article class="p-card">
      ${!p.inStock ? `<span class="flag out">Sold out</span>` : d ? `<span class="flag">-${d}%</span>` : ""}
      ${heart(p)}
      <a class="p-pic" href="#product-${p.id}" tabindex="-1" aria-hidden="true">${pic(p)}</a>
      <div class="p-info">
        <a class="p-name" href="#product-${p.id}">${esc(p.name)}</a>
        <span class="p-meta">${esc(p.type)}. Export from ${p.exportMin} pcs</span>
        <div class="p-foot">
          <span><span class="price">${money(p.price)}</span>${d ? `<span class="was">${money(p.was)}</span>` : ""}</span>
          <button type="button" class="add-btn" data-action="quick-add" data-id="${p.id}" aria-label="Add ${esc(p.name)} to cart"${p.inStock ? "" : " disabled"}>${icon("plus")}</button>
        </div>
      </div>
    </article>`;
  }

  const grid = (list, view) => `<div class="products${view === "list" ? " list" : ""}">${list.map(card).join("")}</div>`;

  function empty(title, text, href, cta) {
    return `<div class="empty"><h2>${esc(title)}</h2><p>${esc(text)}</p>${href ? `<a class="btn" href="${href}">${esc(cta)}</a>` : ""}</div>`;
  }

  /* ---------- Home ---------- */
  function home(state) {
    const deals = PRODUCTS.filter(p => off(p) && p.inStock).sort((a, b) => off(b) - off(a));
    const slides = [
      ["s1", "Human hair, by length and colour", "Wigs, bundles, closures and extensions.", "#shop-human-hair", "Shop human hair", photoOr("banner1", art("wig", "#231a1c"))],
      ["s2", "Phones and electronics", "Smartphones, laptops, audio and power.", "#shop-phones", "Shop phones", photoOr("banner2", art("phone", "#6d4a9c"))],
      ["s3", "Buying for another country?", "Talk to the owner about quantity, price and shipping.", "#chat", "Chat with the owner", photoOr("banner3", art("dress", "#c4245c"))]
    ];
    return `<div class="wrap">
      <h1 class="sr">VenusLuxe store</h1>
      <div class="hero">
        <nav class="rail" aria-label="All categories">${CATS.map(c => `<a href="#shop-${c.id}">${esc(c.name)}${icon("next")}</a>`).join("")}</nav>
        <section class="slider" aria-roledescription="carousel" aria-label="Featured">
          <div class="slides" id="slides">${slides.map((s, i) => `<div class="slide ${s[0]}" aria-label="${i + 1} of ${slides.length}">
              <div><h2>${s[1]}</h2><p>${s[2]}</p><a class="btn gold" href="${s[3]}">${s[4]}</a></div>
              <div class="slide-art">${s[5]}</div>
            </div>`).join("")}</div>
          <div class="slider-ctrl">
            <button type="button" data-action="slide" data-dir="-1" aria-label="Previous slide">${icon("prev")}</button>
            ${slides.map((s, i) => `<button type="button" class="dot${i ? "" : " on"}" data-action="slide-to" data-i="${i}" aria-label="Show slide ${i + 1}"></button>`).join("")}
            <button type="button" data-action="slide" data-dir="1" aria-label="Next slide">${icon("next")}</button>
          </div>
        </section>
        <section class="tag" aria-labelledby="tagTitle">
          <div class="tag-head"><h2 id="tagTitle">Export quote</h2><p>From VenusLuxe to your country</p></div>
          <form id="dealForm" novalidate>
            <label class="field"><span>Ship to</span><select name="country" required>${options(CFG.countries, "", "Choose a country")}</select></label>
            <label class="field"><span>Product group</span><select name="cat">${options(CATS.map(c => c.name))}</select></label>
            <label class="field"><span>Quantity (pieces)</span><input type="number" name="qty" min="1" value="10" required inputmode="numeric"></label>
            <button class="btn block" type="submit">Start the deal in chat</button>
          </form>
        </section>
      </div>

      <section class="section" aria-labelledby="h-cats">
        <div class="section-head"><h2 id="h-cats">Shop by category</h2></div>
        <div class="cats">${CATS.map((c, i) => `<a href="#shop-${c.id}"><span class="pic">${photoOr(c.id, art(c.art, ["#231a1c", "#6d4a9c", "#1f6b55", "#b01e3c", "#23233a", "#c4245c", "#6b2464", "#c9972f", "#6b2464"][i]))}</span>${esc(c.name)}</a>`).join("")}</div>
      </section>

      <section class="section" aria-labelledby="h-deals">
        <div class="section-head"><h2 id="h-deals">Price drops</h2><a href="#shop" data-action="show-sale">See all price drops</a></div>
        <div class="scroller">${deals.slice(0, 10).map(card).join("")}</div>
      </section>

      <section class="section" aria-labelledby="h-all">
        <div class="section-head"><h2 id="h-all">Picked for you</h2>${sampleNote()}</div>
        <div class="chips" style="display:flex">${[["featured", "Featured"], ["new", "Newest"], ["low", "Lowest price"]].map(s => `<button type="button" class="chip${state.homeSort === s[0] ? " on" : ""}" data-action="home-sort" data-sort="${s[0]}">${s[1]}</button>`).join("")}</div>
        <div id="homeGrid">${grid(sortList(PRODUCTS.slice(), state.homeSort).slice(0, 10))}</div>
        <div class="more"><a class="btn alt" href="#shop">Browse all ${PRODUCTS.length} products</a></div>
      </section>

      <section class="section" aria-labelledby="h-how">
        <div class="section-head"><h2 id="h-how">From cart to delivery</h2></div>
        ${steps()}
      </section>
    </div>`;
  }

  const steps = () => `<ol class="steps">
    <li><strong>Choose your items</strong><p>Add them to your cart or save them to your wishlist.</p></li>
    <li><strong>Join the payment waitlist</strong><p>Send your order details. No money is taken on this site.</p></li>
    <li><strong>Agree the deal</strong><p>The owner confirms price, shipping and how to pay in chat.</p></li>
    <li><strong>Receive your order</strong><p>Pickup, local delivery or export, as you agreed.</p></li>
  </ol>`;

  /* ---------- Shop ---------- */
  function sortList(list, sort) {
    const by = {
      featured: (a, b) => a.rank - b.rank,
      new: (a, b) => b.added - a.added,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name)
    };
    return list.sort(by[sort] || by.featured);
  }

  function matches(p, q) {
    if (!q) return true;
    const hay = [p.name, p.type, (catOf(p.cat) || {}).name].join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w.length > 3 ? w.replace(/s$/, "") : w));
  }

  function filtered(f) {
    return sortList(PRODUCTS.filter(p =>
      (!f.cat || p.cat === f.cat) &&
      matches(p, f.q) &&
      (!f.types.length || f.types.includes(p.type)) &&
      (f.min === "" || p.price >= Number(f.min)) &&
      (f.max === "" || p.price <= Number(f.max)) &&
      (!f.stock || p.inStock) &&
      (!f.sale || off(p)) &&
      (!f.bulk || p.exportMin <= 10)
    ), f.sort);
  }

  function filterForm(f) {
    const types = f.cat ? catOf(f.cat).types : [];
    const check = (key, label) => `<label class="check"><input type="checkbox" data-filter="${key}"${f[key] ? " checked" : ""}> ${label}</label>`;
    return `<div class="filters">
      <fieldset class="filter-group"><legend>Category</legend><div class="filter-cats">
        <a href="#shop"${f.cat ? "" : ' class="on"'}>All products</a>
        ${CATS.map(c => `<a href="#shop-${c.id}"${f.cat === c.id ? ' class="on"' : ""}>${esc(c.name)}</a>`).join("")}
      </div></fieldset>
      ${types.length ? `<fieldset class="filter-group"><legend>Type</legend><div>${types.map(t => `<label class="check"><input type="checkbox" data-filter="type" value="${esc(t)}"${f.types.includes(t) ? " checked" : ""}> ${esc(t)}</label>`).join("")}</div></fieldset>` : ""}
      <fieldset class="filter-group"><legend>Price (${esc(CFG.currencySymbol.trim())})</legend><div>
        <div class="price-row">
          <input type="number" min="0" inputmode="numeric" placeholder="Min" aria-label="Lowest price" data-filter="min" value="${esc(f.min)}">
          <span>to</span>
          <input type="number" min="0" inputmode="numeric" placeholder="Max" aria-label="Highest price" data-filter="max" value="${esc(f.max)}">
        </div>
        <div class="chips" style="margin:8px 0 0">${[["", 20, "Under " + money(20)], [20, 50, money(20) + " to " + money(50)], [50, 150, money(50) + " to " + money(150)], [150, "", "Over " + money(150)]].map(r => `<button type="button" class="chip${String(f.min) === String(r[0]) && String(f.max) === String(r[1]) ? " on" : ""}" data-action="price" data-min="${r[0]}" data-max="${r[1]}">${r[2]}</button>`).join("")}</div>
      </div></fieldset>
      <fieldset class="filter-group"><legend>Show only</legend><div>
        ${check("stock", "In stock")}
        ${check("sale", "Price drops")}
        ${check("bulk", "Export from 10 pcs or fewer")}
      </div></fieldset>
      <button type="button" class="link-btn" data-action="clear-filters">Clear all filters</button>
    </div>`;
  }

  const SORTS = [["featured", "Featured"], ["new", "Newest"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["name", "Name A to Z"]];

  function results(f, limit) {
    const list = filtered(f);
    const chips = [];
    const chip = (label, key, val) => chips.push(`<button type="button" class="chip on" data-action="drop-filter" data-key="${key}" data-val="${esc(val || "")}" aria-label="Remove filter ${esc(label)}">${esc(label)} ${icon("close")}</button>`);
    if (f.q) chip("Search: " + f.q, "q");
    f.types.forEach(t => chip(t, "type", t));
    if (f.min !== "" || f.max !== "") chip(`Price ${f.min !== "" ? money(f.min) : "0"} to ${f.max !== "" ? money(f.max) : "any"}`, "price");
    if (f.stock) chip("In stock", "stock");
    if (f.sale) chip("Price drops", "sale");
    if (f.bulk) chip("Small export minimum", "bulk");
    return `<p class="small muted" aria-live="polite">${list.length} ${list.length === 1 ? "product" : "products"} ${sampleNote() ? "(sample data)" : ""}</p>
      <div class="chips">${chips.join("")}</div>
      ${list.length ? grid(list.slice(0, limit), f.view) : `<div class="empty"><h2>No products match</h2><p>Try fewer filters or a shorter search, or ask the owner whether they can source it.</p><button type="button" class="btn" data-action="clear-filters">Clear filters</button> <a class="btn alt" href="#chat">Ask the owner</a></div>`}
      ${list.length > limit ? `<div class="more"><button type="button" class="btn alt" data-action="load-more">Show more products</button></div>` : ""}`;
  }

  function shop(f, limit) {
    const title = f.cat ? catOf(f.cat).name : "All products";
    return `<div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a> / ${esc(title)}</nav>
      <h1>${esc(title)}</h1>
      <div class="shop">
        <aside class="sidebar card" id="sidebar" aria-label="Filters">${filterForm(f)}</aside>
        <div>
          <div class="toolbar">
            <button type="button" class="btn alt sm filter-open" data-action="open-filters">${icon("filter")} Filters</button>
            <div class="sort-btns" role="group" aria-label="Sort by">${SORTS.slice(0, 4).map(s => `<button type="button" data-action="sort" data-sort="${s[0]}" class="${f.sort === s[0] ? "on" : ""}">${s[1]}</button>`).join("")}</div>
            <select class="sort-select" data-filter="sort" aria-label="Sort by">${SORTS.map(s => `<option value="${s[0]}"${f.sort === s[0] ? " selected" : ""}>${s[1]}</option>`).join("")}</select>
            <span class="spacer"></span>
            <span class="view-btns">
              <button type="button" class="icon-btn${f.view === "grid" ? " on" : ""}" data-action="view" data-view="grid" aria-label="Grid view">${icon("grid")}</button>
              <button type="button" class="icon-btn${f.view === "list" ? " on" : ""}" data-action="view" data-view="list" aria-label="List view">${icon("list")}</button>
            </span>
          </div>
          <div id="results">${results(f, limit)}</div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Product ---------- */
  function product(p, sel) {
    const c = catOf(p.cat), unit = S.unitPrice(p, sel.option), d = off(p);
    const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 5);
    return `<div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a> / <a href="#shop-${c.id}">${esc(c.name)}</a> / ${esc(p.name)}</nav>
      <div class="pdp">
        <div class="gallery">
          <div class="main-pic" id="mainPic">${pic(p, sel.color, true)}</div>
          ${p.image ? "" : `<div class="thumbs" aria-label="Colour previews">${p.colors.map(col => `<button type="button" data-action="color" data-color="${esc(col.name)}" class="${col.name === sel.color ? "on" : ""}" aria-label="${esc(col.name)}">${art(p.art, col.hex)}</button>`).join("")}</div>`}
          <span class="small muted">${p.image ? "Hover or tap the picture to zoom." : "Illustration, not a photo. Hover or tap to zoom."}</span>
        </div>
        <div class="card">
          <h1>${esc(p.name)}</h1>
          <div><span class="price" id="pdpPrice">${money(unit)}</span>${d && unit === p.price ? `<span class="was" id="pdpWas">${money(p.was)}</span>` : ""}</div>
          <p class="small muted">${p.inStock ? "In stock." : "Sold out. Ask the owner about restocking."} ${CFG.sampleMode ? "Sample listing." : ""}</p>
          <div class="opt"><strong>Colour: <span id="colorName">${esc(sel.color)}</span></strong>
            <div class="swatches">${p.colors.map(col => `<button type="button" class="swatch${col.name === sel.color ? " on" : ""}" style="background:${col.hex}" data-action="color" data-color="${esc(col.name)}" aria-label="${esc(col.name)}" aria-pressed="${col.name === sel.color}"></button>`).join("")}</div>
          </div>
          ${p.option ? `<div class="opt"><strong>${esc(p.option.label)}</strong><div class="chips" style="margin:0">${p.option.values.map(v => `<button type="button" class="chip${v === sel.option ? " on" : ""}" data-action="option" data-value="${esc(v)}" aria-pressed="${v === sel.option}">${esc(v)}</button>`).join("")}</div></div>` : ""}
          <div class="opt"><strong>Quantity</strong>
            <span class="qty">
              <button type="button" data-action="pdp-qty" data-d="-1" aria-label="One fewer">−</button>
              <input type="number" id="pdpQty" min="1" max="999" value="${sel.qty}" aria-label="Quantity">
              <button type="button" data-action="pdp-qty" data-d="1" aria-label="One more">+</button>
            </span>
          </div>
          <div class="buy-row">
            <button type="button" class="btn" data-action="pdp-add"${p.inStock ? "" : " disabled"}>Add to cart</button>
            <button type="button" class="btn alt" data-action="pdp-buy"${p.inStock ? "" : " disabled"}>Order now</button>
            ${heart(p, "heart-lg")}
          </div>
          <div class="export-box">
            <h3>Buying ${p.exportMin} or more for export?</h3>
            <p>Agree a quantity price and shipping directly with the owner.</p>
            <button type="button" class="btn gold sm" data-action="ask-export" data-id="${p.id}">Ask for an export quote</button>
            <button type="button" class="link-btn" data-action="ask-product" data-id="${p.id}">Ask a question about this item</button>
          </div>
        </div>
      </div>
      <section class="section card">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="on" aria-selected="true" data-action="tab" data-tab="desc">Description</button>
          <button type="button" role="tab" aria-selected="false" data-action="tab" data-tab="specs">Details</button>
          <button type="button" role="tab" aria-selected="false" data-action="tab" data-tab="ship">Delivery and export</button>
        </div>
        <div data-pane="desc"><p>${esc(p.desc)}</p></div>
        <div data-pane="specs" hidden><table class="specs">${p.specs.map(s => `<tr><th scope="row">${esc(s[0])}</th><td>${esc(s[1])}</td></tr>`).join("")}</table></div>
        <div data-pane="ship" hidden><p>Pickup, local delivery or export. Cost and timing are confirmed by the owner before you pay anything.</p><p class="muted"><span class="placeholder">Add your delivery times and return policy here</span></p></div>
      </section>
      <section class="section"><div class="section-head"><h2>More in ${esc(c.name.toLowerCase())}</h2></div>${grid(related)}</section>
    </div>`;
  }

  /* ---------- Cart ---------- */
  function line(l, list) {
    const p = S.find(l.id), u = S.unitPrice(p, l.option);
    return `<div class="line" data-key="${esc(l.key)}">
      <a class="line-pic" href="#product-${p.id}" aria-label="${esc(p.name)}">${pic(p, l.color)}</a>
      <div>
        <div class="line-top"><div><a href="#product-${p.id}"><strong>${esc(p.name)}</strong></a><div class="small muted">${esc(l.color)}${l.option ? ", " + esc(l.option) : ""}${list === "waitlist" ? ", quantity " + l.qty : ""}</div></div><span class="price">${money(u * l.qty)}</span></div>
        <div class="line-actions">
          ${list === "cart" ? `<span class="qty">
              <button type="button" data-action="line-qty" data-d="-1" aria-label="One fewer">−</button>
              <input type="number" min="1" max="999" value="${l.qty}" data-qty aria-label="Quantity of ${esc(p.name)}">
              <button type="button" data-action="line-qty" data-d="1" aria-label="One more">+</button>
            </span>
            <button type="button" class="link-btn" data-action="to-waitlist">Pay for this later</button>`
          : `<button type="button" class="link-btn" data-action="to-cart">Move back to cart</button>`}
          <button type="button" class="link-btn" data-action="remove" data-list="${list}">Remove</button>
        </div>
      </div>
    </div>`;
  }

  function cart() {
    const { cart, waitlist } = S.data;
    return `<div class="wrap">
      <h1>Your cart</h1>
      <div class="two-col">
        <div>
          ${cart.length ? `<div class="card">${cart.map(l => line(l, "cart")).join("")}</div>` : empty("Your cart is empty", "Add something you like, and it will wait for you here.", "#shop", "Browse products")}
          ${waitlist.length ? `<section class="section"><div class="section-head"><h2>Waiting to pay later</h2><span class="muted small">${waitlist.length} saved. Not included in this order.</span></div><div class="card">${waitlist.map(l => line(l, "waitlist")).join("")}</div></section>` : ""}
        </div>
        ${cart.length ? `<aside class="card summary"><h2>Summary</h2>
          <div class="sum-row"><span>Items (${S.count()})</span><span>${money(S.total(cart))}</span></div>
          <div class="sum-row"><span>Delivery</span><span class="muted">Quoted by owner</span></div>
          <div class="sum-row total"><span>Subtotal</span><span>${money(S.total(cart))}</span></div>
          <p class="small muted">No payment is taken on this site.</p>
          <a class="btn block" href="#checkout">Go to checkout</a>
        </aside>` : ""}
      </div>
    </div>`;
  }

  /* ---------- Checkout ---------- */
  const METHODS = [
    ["pickup", "Pick up from the seller", "Collect once your order is confirmed."],
    ["local", "Local delivery", "The owner quotes the delivery cost."],
    ["export", "Export to another country", "The owner quotes freight and tells you what documents are needed."]
  ];
  const methodName = id => (METHODS.find(m => m[0] === id) || METHODS[0])[1];

  const field = (name, label, value, attrs, errors) => `<label class="field${errors[name] ? " bad" : ""}"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs || 'type="text"'}${errors[name] ? ' aria-invalid="true"' : ""}>${errors[name] ? `<span class="err">${errors[name]}</span>` : ""}</label>`;
  const selectField = (name, label, value, list, first, errors) => `<label class="field${errors[name] ? " bad" : ""}"><span>${label}</span><select name="${name}">${options(list, value, first)}</select>${errors[name] ? `<span class="err">${errors[name]}</span>` : ""}</label>`;

  function checkout(co, errors) {
    const lines = S.data.cart, f = co.form;
    if (!lines.length) return `<div class="wrap">${empty("Nothing to check out", "Your cart is empty.", "#shop", "Browse products")}</div>`;
    const names = ["Your details", "Delivery", "Review"];
    let body = "";
    if (co.step === 1) {
      body = `${S.data.user ? "" : `<p class="small">Have an account? <a href="#account">Sign in</a>, or continue as a guest.</p>`}
        ${S.data.addresses.length ? `<div class="chips" style="display:flex">${S.data.addresses.map((a, i) => `<button type="button" class="chip" data-action="use-address" data-i="${i}">Use ${esc(a.label)}</button>`).join("")}</div>` : ""}
        <div class="grid-2">
          ${field("name", "Full name", f.name, 'type="text" autocomplete="name"', errors)}
          ${field("phone", "Phone number", f.phone, 'type="tel" autocomplete="tel"', errors)}
          ${field("email", "Email (optional)", f.email, 'type="email" autocomplete="email"', errors)}
          ${selectField("country", "Country", f.country, CFG.countries, "Choose a country", errors)}
          ${field("city", "City", f.city, 'type="text" autocomplete="address-level2"', errors)}
          ${field("address", "Street, area or landmark", f.address, 'type="text" autocomplete="street-address"', errors)}
        </div>`;
    } else if (co.step === 2) {
      body = `${METHODS.map(m => `<label class="radio-card"><input type="radio" name="method" value="${m[0]}"${f.method === m[0] ? " checked" : ""}><span><strong>${m[1]}</strong><span class="small muted">${m[2]}</span></span></label>`).join("")}
        <label class="field"><span>Notes for the owner (optional)</span><textarea name="notes" maxlength="500">${esc(f.notes)}</textarea></label>`;
    } else {
      body = `<h3>Deliver to</h3><p>${esc(f.name)}, ${esc(f.phone)}<br>${esc(f.address)}, ${esc(f.city)}, ${esc(f.country)}</p>
        <h3>Delivery</h3><p>${methodName(f.method)}${f.notes ? "<br><span class='muted'>" + esc(f.notes) + "</span>" : ""}</p>
        <label class="check"><input type="checkbox" name="agree"> I understand no payment is taken now. The owner confirms the final price first.</label>
        ${errors.agree ? `<p class="err">${errors.agree}</p>` : ""}`;
    }
    return `<div class="wrap">
      <h1>Checkout</h1>
      <ol class="progress">${names.map((n, i) => `<li class="${i + 1 === co.step ? "now" : i + 1 < co.step ? "done" : ""}">${n}</li>`).join("")}</ol>
      <div class="two-col">
        <form class="card" id="checkoutForm" novalidate>
          <h2>${names[co.step - 1]}</h2>${body}
          <div class="form-foot">
            ${co.step > 1 ? `<button type="button" class="btn alt" data-action="co-back">Back</button>` : `<a class="btn alt" href="#cart">Back to cart</a>`}
            <button type="submit" class="btn">${co.step === 3 ? "Join payment waitlist" : "Continue"}</button>
          </div>
        </form>
        <aside class="card summary"><h2>Your order</h2>
          ${lines.map(l => `<div class="sum-row small"><span>${l.qty} × ${esc(S.find(l.id).name)}</span><span>${money(S.unitPrice(S.find(l.id), l.option) * l.qty)}</span></div>`).join("")}
          <div class="sum-row total"><span>Subtotal</span><span>${money(S.total(lines))}</span></div>
          <p class="small muted">Delivery cost is added after the owner quotes it.</p>
        </aside>
      </div>
    </div>`;
  }

  function orderText(o) {
    const d = o.delivery;
    return [`Hello ${CFG.brand}, here is my order ${o.id}.`, "",
      ...o.items.map(i => `${i.qty} x ${i.name} (${i.color}${i.option ? ", " + i.option : ""}) ${money(i.price * i.qty)}`),
      `Subtotal: ${money(o.subtotal)}`, "",
      `Name: ${d.name}`, `Phone: ${d.phone}`, `Address: ${d.address}, ${d.city}, ${d.country}`,
      `Delivery: ${methodName(d.method)}`, d.notes ? `Notes: ${d.notes}` : "", "", "Please confirm the total and how to pay."].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  }

  /* Real ways to reach the seller, once added in config.js */
  function sendVia(text) {
    const c = CFG.contact, t = encodeURIComponent(text), links = [];
    if (c.whatsapp) links.push(`<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ""))}?text=${t}">Send on WhatsApp</a>`);
    if (c.telegram) links.push(`<a class="btn sm alt" target="_blank" rel="noopener" href="https://t.me/${encodeURIComponent(c.telegram)}?text=${t}">Open Telegram</a>`);
    if (c.email) links.push(`<a class="btn sm alt" href="mailto:${esc(c.email)}?subject=${encodeURIComponent(CFG.brand + " enquiry")}&body=${t}">Email ${esc(c.email)}</a>`);
    links.push(`<button type="button" class="btn sm alt" data-action="copy" data-text="${esc(text)}">Copy message</button>`);
    if (!c.whatsapp && !c.telegram && !c.email) links.push(`<span class="muted">The seller's WhatsApp, Telegram and email are not added yet.</span>`);
    return links.join("");
  }

  function placed(o) {
    return `<div class="wrap"><div class="card auth" style="max-width:620px;text-align:center">
      <svg class="success-mark" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40"/><path d="M24 42l11 11 22-25"/></svg>
      <h1>You're on the payment waitlist</h1>
      <p style="margin-inline:auto">Order <strong>${esc(o.id)}</strong> is saved on this device. <strong>Send it to the owner</strong> so they can confirm the price and delivery.</p>
      <div class="share-row" style="justify-content:center">${sendVia(orderText(o))}</div>
      <p><a href="#account-orders">View your orders</a></p>
    </div></div>`;
  }

  /* ---------- Wishlist ---------- */
  function wishlist(embedded) {
    const list = S.data.wishlist.map(S.find).filter(Boolean);
    const body = list.length ? grid(list) : empty("No saved items yet", "Tap the heart on any product to keep it here.", "#shop", "Browse products");
    return embedded ? body : `<div class="wrap"><h1>Wishlist</h1>${body}</div>`;
  }

  /* ---------- Sign in and register ---------- */
  function auth(mode, v, errors) {
    const reg = mode === "register";
    const pw = (name, label, ac) => `<div class="field${errors[name] ? " bad" : ""}"><label for="f-${name}">${label}</label><div class="pw-wrap"><input id="f-${name}" name="${name}" type="password" autocomplete="${ac}"><button type="button" class="btn alt sm" data-action="show-pw" aria-pressed="false">Show</button></div>${errors[name] ? `<span class="err">${errors[name]}</span>` : ""}</div>`;
    return `<div class="wrap"><div class="card auth">
      <div class="tabs" role="tablist">
        <button type="button" role="tab" class="${reg ? "" : "on"}" aria-selected="${!reg}" data-action="auth-mode" data-mode="login">Sign in</button>
        <button type="button" role="tab" class="${reg ? "on" : ""}" aria-selected="${reg}" data-action="auth-mode" data-mode="register">Create account</button>
      </div>
      <h1>${reg ? "Create your account" : "Welcome back"}</h1>
      <p class="notice">Preview only: accounts are not checked on a server and your password is not saved. Do not use a real password.</p>
      <form id="authForm" data-mode="${mode}" novalidate>
        ${reg ? field("name", "Full name", v.name || "", 'type="text" autocomplete="name"', errors) : ""}
        ${field("email", "Email", v.email || "", 'type="email" autocomplete="email"', errors)}
        ${reg ? field("phone", "Phone number", v.phone || "", 'type="tel" autocomplete="tel"', errors) + selectField("country", "Country", v.country || "", CFG.countries, "Choose a country", errors) : ""}
        ${pw("password", "Password", reg ? "new-password" : "current-password")}
        ${reg ? `<div class="meter" aria-hidden="true"><i id="meter"></i></div><p class="small muted" id="meterText">At least 8 characters.</p>${pw("confirm", "Repeat password", "new-password")}
          <label class="check"><input type="checkbox" name="agree"> I agree to the <span class="placeholder">terms (# VenusLuxe – Terms & Conditions

**Last Updated: December 17, 2026**

## 1. Introduction
Welcome to VenusLuxe. By accessing or using our website, you agree to these Terms & Conditions. Please read them carefully before using our services.

VenusLuxe is an online shopping platform offering products across multiple categories, including electronics, fashion, beauty, home appliances, mobile devices, and accessories.

## 2. Website Usage
- You must provide accurate information when creating an account or placing an order.
- You must not use our website for illegal activities.
- You must not attempt to damage, hack, or disrupt our website.
- We reserve the right to restrict accounts involved in fraudulent or abusive activities.

## 3. Products and Pricing
- Product descriptions, images, specifications, and prices are provided for customer information.
- Product availability and prices may change without prior notice.
- We aim to provide accurate product information but cannot guarantee that every image or description is an exact representation.
- Orders are subject to availability and confirmation.

## 4. Orders and Purchases
- Adding products to your cart does not guarantee availability or reserve the products.
- An order is confirmed only after VenusLuxe provides confirmation.
- We reserve the right to reject or cancel orders in cases of pricing errors, stock shortages, or suspected fraudulent activity.

## 5. Payments
- Payment arrangements will be communicated through official VenusLuxe channels.
- Customers should only make payments using officially confirmed payment instructions.
- Never send payments to unauthorized individuals claiming to represent VenusLuxe.

## 6. Shipping and Delivery
- Delivery times depend on product availability, destination, and shipping arrangements.
- International customers may be responsible for customs duties, taxes, and import fees.
- Customers must provide accurate delivery information.
- VenusLuxe is not responsible for delays caused by customs authorities, shipping companies, or circumstances beyond our reasonable control.

## 7. Returns and Refunds
- Return and refund requests must be submitted through official VenusLuxe communication channels.
- Products must meet the applicable return conditions.
- Damaged, defective, or incorrect products should be reported as soon as possible after receipt.
- Refund eligibility and processing will be assessed according to the applicable return policy and consumer protection laws.

## 8. Customer Accounts
- You are responsible for maintaining the confidentiality of your account credentials.
- You are responsible for activities conducted through your account.
- VenusLuxe reserves the right to suspend accounts involved in fraudulent or unauthorized activities.

## 9. Privacy and Personal Information
We respect customer privacy. Personal information may be used to:
- Process customer enquiries and orders.
- Communicate order updates.
- Improve our website and services.
- Support customer service.

Personal information will be handled according to our Privacy Policy and applicable data protection laws.

## 10. Intellectual Property
All VenusLuxe branding, logos, website content, and original materials are protected by applicable intellectual property laws. Unauthorized copying, distribution, or commercial use is prohibited.

## 11. Limitation of Liability
VenusLuxe will not be responsible for indirect losses resulting from website interruptions, third-party service failures, or circumstances beyond our reasonable control, subject to applicable law.

Nothing in these terms excludes rights or liabilities that cannot legally be excluded.

## 12. Changes to These Terms
VenusLuxe reserves the right to update these Terms & Conditions when necessary. Updated terms will be published on this website.

## 13. Contact Information
For questions, complaints, orders, or other enquiries, please contact us through the official VenusLuxe website communication channels.

**Thank you for choosing VenusLuxe.**

Your shopping experience matters to us.)</span></label>${errors.agree ? `<p class="err">${errors.agree}</p>` : ""}` : `<button type="button" class="link-btn" data-action="forgot">Forgot password?</button>`}
        <button class="btn block" type="submit">${reg ? "Create account" : "Sign in"}</button>
      </form>
    </div></div>`;
  }

  /* ---------- Dashboard ---------- */
  function orderCard(o) {
    const cancelled = o.status === "Cancelled";
    return `<article class="card order">
      <div class="line-top"><div><strong>${esc(o.id)}</strong> <span class="status${cancelled ? " cancel" : ""}">${esc(o.status)}</span><div class="small muted">${new Date(o.date).toLocaleDateString(undefined, { dateStyle: "medium" })}. ${methodName(o.delivery.method)}</div></div><span class="price">${money(o.subtotal)}</span></div>
      <div class="order-pics">${o.items.map(i => { const p = S.find(i.id); return p ? `<span title="${esc(i.name)}">${pic(p, i.color)}</span>` : ""; }).join("")}</div>
      <div class="small">${o.items.map(i => `${i.qty} × ${esc(i.name)}`).join("<br>")}</div>
      ${cancelled ? "" : `<ol class="progress" style="margin:14px 0 8px"><li class="done">On waitlist</li><li class="now">Owner confirms</li><li>Payment</li><li>Delivery</li></ol>
      <div class="share-row">${sendVia(orderText(o))}</div>`}
      <button type="button" class="link-btn" data-action="reorder" data-id="${esc(o.id)}">Add these items to cart again</button>
      ${cancelled ? "" : `<button type="button" class="link-btn" data-action="cancel-order" data-id="${esc(o.id)}" style="margin-left:14px">Cancel order</button>`}
    </article>`;
  }

  function account(tab, errors) {
    const d = S.data, u = d.user;
    const tabs = [["overview", "Overview"], ["orders", "Orders"], ["wishlist", "Wishlist"], ["addresses", "Addresses"], ["messages", "Messages"], ["profile", "Profile"]];
    let body = "";
    if (tab === "orders") body = d.orders.length ? d.orders.map(orderCard).join("") : empty("No orders yet", "Orders you place on the payment waitlist appear here.", "#shop", "Start shopping");
    else if (tab === "wishlist") body = wishlist(true);
    else if (tab === "addresses") body = `${d.addresses.map((a, i) => `<div class="card order"><div class="line-top"><strong>${esc(a.label)}</strong><button type="button" class="link-btn" data-action="del-address" data-i="${i}">Remove</button></div><div>${esc(a.address)}, ${esc(a.city)}, ${esc(a.country)}<br>${esc(a.phone)}</div></div>`).join("")}
      <form class="card" id="addressForm" novalidate><h3>Add an address</h3><div class="grid-2">
        ${field("label", "Name for this address", "", 'type="text" placeholder="Home, shop, warehouse"', errors)}
        ${field("phone", "Phone number", u.phone || "", 'type="tel"', errors)}
        ${selectField("country", "Country", u.country || "", CFG.countries, "Choose a country", errors)}
        ${field("city", "City", "", 'type="text"', errors)}
        </div>${field("address", "Street, area or landmark", "", 'type="text"', errors)}
        <button class="btn" type="submit">Save address</button></form>`;
    else if (tab === "messages") body = `<div class="card">${d.messages.length ? `<p>You have ${d.messages.filter(m => m.from === "me").length} messages in your chat.</p>` : `<p>You have not written to the owner yet.</p>`}<a class="btn" href="#chat">Open chat</a></div>`;
    else if (tab === "profile") body = `<form class="card" id="profileForm" novalidate><div class="grid-2">
        ${field("name", "Full name", u.name, 'type="text"', errors)}
        ${field("email", "Email", u.email, 'type="email"', errors)}
        ${field("phone", "Phone number", u.phone || "", 'type="tel"', errors)}
        ${selectField("country", "Country", u.country || "", CFG.countries, "Choose a country", errors)}
        </div><button class="btn" type="submit">Save changes</button>
        <p style="margin-top:18px"><button type="button" class="link-btn" data-action="clear-data">Delete my data from this device</button></p></form>`;
    else body = `<div class="stats">
        <a href="#account-orders"><b>${d.orders.filter(o => o.status === "Waiting to pay").length}</b>Waiting to pay</a>
        <a href="#cart"><b>${S.count()}</b>In cart</a>
        <a href="#account-wishlist"><b>${d.wishlist.length}</b>Wishlist</a>
        <a href="#account-messages"><b>${d.messages.filter(m => m.from === "me").length}</b>Messages</a>
      </div>
      <h2>Latest order</h2>${d.orders.length ? orderCard(d.orders[0]) : `<p class="muted">No orders yet.</p>`}
      ${d.recent.length ? `<h2 style="margin-top:22px">Recently viewed</h2><div class="scroller">${d.recent.map(S.find).filter(Boolean).map(card).join("")}</div>` : ""}`;
    return `<div class="wrap">
      <h1>Hello, ${esc(u.name.split(" ")[0])}</h1>
      <div class="dash">
        <nav class="dash-nav" aria-label="Account">${tabs.map(t => `<a href="#account${t[0] === "overview" ? "" : "-" + t[0]}" class="${tab === t[0] ? "on" : ""}">${t[1]}</a>`).join("")}<button type="button" data-action="sign-out">Sign out</button></nav>
        <div style="min-width:0">${body}</div>
      </div>
    </div>`;
  }

  /* ---------- Chat ---------- */
  function chat(draft) {
    const msgs = S.data.messages;
    const last = [...msgs].reverse().find(m => m.from === "me");
    const time = t => new Date(t).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    return `<div class="chat">
      <div class="msgs" data-msgs aria-live="polite">
        <div class="msg info">Write to the owner of ${esc(CFG.brand)} about products, price or export.\nThis preview chat saves messages on your device. To deliver one, use the send buttons below.</div>
        ${msgs.map(m => `<div class="msg me">${esc(m.text)}<time>${time(m.ts)}, saved on this device</time></div>`).join("")}
      </div>
      ${last ? `<div class="send-via"><span>Deliver your last message:</span>${sendVia(last.text)}</div>` : ""}
      <div class="quick">${["Is this still available?", "What is your wholesale price?", "Can you export to my country?", "How long does delivery take?"].map(q => `<button type="button" class="chip" data-action="quick-msg">${q}</button>`).join("")}</div>
      <details><summary>Export enquiry form</summary>
        <form data-export novalidate>
          <div class="grid-2">
            <label class="field"><span>Destination country</span><select name="country" required>${options(CFG.countries, "", "Choose a country")}</select></label>
            <label class="field"><span>Quantity</span><input type="number" name="qty" min="1" inputmode="numeric"></label>
          </div>
          <label class="field"><span>Products you want</span><input type="text" name="items" maxlength="200"></label>
          <label class="field"><span>Shipping preference</span><select name="ship">${options(["Air freight", "Sea freight", "Courier", "Not sure yet"])}</select></label>
          <button class="btn sm" type="submit">Write my message</button>
        </form>
      </details>
      <form class="compose" data-compose>
        <textarea name="text" placeholder="Type your message" aria-label="Your message" maxlength="1000">${esc(draft || "")}</textarea>
        <button class="btn" type="submit" aria-label="Save message">${icon("send")}</button>
      </form>
    </div>`;
  }

  const chatPage = draft => `<div class="wrap chat-page"><h1>Chat with the owner</h1><div class="card" data-chat-host>${chat(draft)}</div></div>`;

  /* ---------- Help and footer ---------- */
  function help() {
    const faq = [
      ["Do I pay on this website?", "No. You join the payment waitlist, and the owner agrees the price and payment with you directly."],
      ["Can you ship to my country?", "Send an export enquiry with your country and quantity. The owner will say what is possible and what it costs."],
      ["Is there a minimum order?", "Single items can go in the cart. Export quantity prices start from the minimum shown on each product."],
      ["What is your return policy?", "Add your return policy here."],
      ["Where are you located?", CFG.contact.location || "Add your shop location here."]
    ];
    return `<div class="wrap"><h1>How ordering works</h1>${steps()}
      <section class="section card"><h2>Common questions</h2>${faq.map(q => `<details style="border-bottom:1px solid var(--line);padding:10px 0"><summary><strong>${q[0]}</strong></summary><p style="margin-top:8px">${esc(q[1])}</p></details>`).join("")}</section>
      <div class="more"><a class="btn" href="#chat">Chat with the owner</a></div></div>`;
  }

  function footer() {
    const c = CFG.contact, ph = (v, label) => v ? esc(v) : `<span class="placeholder">Add ${label}</span>`;
    return `<div class="wrap foot-grid">
      <div><h3>VenusLuxe</h3><p>Human hair, phones, fashion, beauty and electronics from one seller, for local buyers and export.</p>${CFG.sampleMode ? `<p class="small">Preview store with sample products. No payments are taken.</p>` : ""}</div>
      <div><h3>Shop</h3><ul>${CATS.slice(0, 6).map(x => `<li><a href="#shop-${x.id}">${esc(x.name)}</a></li>`).join("")}<li><a href="#shop">All products</a></li></ul></div>
      <div><h3>Contact the owner</h3><ul>
        <li>Phone: ${ph(c.phone, "phone number")}</li>
        <li>WhatsApp: ${ph(c.whatsapp, "WhatsApp number")}</li>
        <li>Email: ${ph(c.email, "email")}</li>
        <li>Location: ${ph(c.location, "location")}</li>
        <li><a href="#chat">Open chat</a></li><li><a href="#help">How ordering works</a></li>
      </ul></div>
    </div>`;
  }

  window.VL_PAGES = { esc, money, photoOr, pic, card, grid, home, shop, results, filterForm, filtered, sortList, product, cart, checkout, placed, wishlist, auth, account, chat, chatPage, help, footer, empty, matches, methodName };
})();

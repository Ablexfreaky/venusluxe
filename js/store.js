/* Shopper data. Front-end only: everything stays in this browser.
   Passwords are never saved. Replace this file with server calls later. */
(function () {
  const KEY = "venusluxe-v1";
  const blank = () => ({ cart: [], waitlist: [], wishlist: [], orders: [], addresses: [], messages: [], recent: [], user: null });

  let data = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === "object") data = Object.assign(blank(), saved);
  } catch (e) { /* storage unavailable: keep working in memory */ }

  const products = window.VL_PRODUCTS;
  const find = id => products.find(p => p.id === id);

  // Drop entries for products that were later removed from the catalogue.
  data.cart = data.cart.filter(l => find(l.id));
  data.waitlist = data.waitlist.filter(l => find(l.id));
  data.wishlist = data.wishlist.filter(find);
  data.recent = data.recent.filter(find);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    document.dispatchEvent(new CustomEvent("vl:change"));
  }

  const keyOf = (id, color, option) => [id, color, option || ""].join("|");

  function unitPrice(p, option) {
    if (!p.option) return p.price;
    const i = Math.max(0, p.option.values.indexOf(option));
    return p.price + i * (p.option.step || 0);
  }

  function addLine(list, line) {
    const found = list.find(l => l.key === line.key);
    if (found) found.qty = Math.min(999, found.qty + line.qty);
    else list.push(line);
  }

  window.VL_STORE = {
    get data() { return data; },
    find, unitPrice, save,

    add(id, color, option, qty) {
      const p = find(id);
      if (!p || !p.inStock) return false;
      color = color || p.colors[0].name;
      option = p.option ? (option || p.option.values[0]) : "";
      addLine(data.cart, { key: keyOf(id, color, option), id, color, option, qty: Math.max(1, Math.min(999, qty || 1)) });
      save();
      return true;
    },
    setQty(key, qty) {
      const l = data.cart.find(x => x.key === key);
      if (l) { l.qty = Math.max(1, Math.min(999, Math.round(qty) || 1)); save(); }
    },
    remove(list, key) { data[list] = data[list].filter(l => l.key !== key); save(); },
    move(from, to, key) {
      const l = data[from].find(x => x.key === key);
      if (!l) return;
      data[from] = data[from].filter(x => x.key !== key);
      addLine(data[to], l);
      save();
    },
    toggleWish(id) {
      const i = data.wishlist.indexOf(id);
      if (i > -1) data.wishlist.splice(i, 1); else data.wishlist.unshift(id);
      save();
      return i === -1;
    },
    viewed(id) {
      data.recent = [id].concat(data.recent.filter(x => x !== id)).slice(0, 8);
      save();
    },
    count() { return data.cart.reduce((n, l) => n + l.qty, 0); },
    total(lines) { return lines.reduce((n, l) => n + unitPrice(find(l.id), l.option) * l.qty, 0); },

    placeOrder(delivery) {
      const items = data.cart.map(l => ({ id: l.id, name: find(l.id).name, color: l.color, option: l.option, qty: l.qty, price: unitPrice(find(l.id), l.option) }));
      const order = {
        id: "VL-" + Date.now().toString(36).slice(-6).toUpperCase(),
        date: new Date().toISOString(), status: "Waiting to pay",
        items, subtotal: items.reduce((n, i) => n + i.price * i.qty, 0), delivery
      };
      data.orders.unshift(order);
      data.cart = [];
      save();
      return order;
    },
    cancelOrder(id) {
      const o = data.orders.find(x => x.id === id);
      if (o) { o.status = "Cancelled"; save(); }
    },
    signIn(user) { data.user = user; save(); },
    signOut() { data.user = null; save(); },
    clearAll() { data = blank(); save(); }
  };
})();

/* Cart logic: add, change quantity, remove, clear, WhatsApp message. */
(function () {
  "use strict";
  var KEY = "flame-and-fork-cart";
  var catalog = {};
  window.MENU.concat(window.OFFERS).forEach(function (i) { catalog[i.id] = i; });

  var items = {}; // { dishId: quantity }
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    Object.keys(saved).forEach(function (id) {
      var q = parseInt(saved[id], 10);
      if (catalog.hasOwnProperty(id) && q > 0) items[id] = Math.min(q, 99);
    });
  } catch (e) { /* storage unavailable: the cart still works for this visit */ }

  var listeners = [];
  function changed() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    listeners.forEach(function (fn) { fn(); });
  }

  var rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  window.Cart = {
    money: function (n) { return rupees.format(n); },
    onChange: function (fn) { listeners.push(fn); fn(); },
    add: function (id) {
      if (!catalog.hasOwnProperty(id)) return;
      items[id] = Math.min((items[id] || 0) + 1, 99);
      changed();
    },
    change: function (id, delta) {
      if (!items[id]) return;
      items[id] = Math.min(items[id] + delta, 99);
      if (items[id] <= 0) delete items[id];
      changed();
    },
    remove: function (id) { delete items[id]; changed(); },
    clear: function () { items = {}; changed(); },
    lines: function () {
      return Object.keys(items).map(function (id) {
        return { item: catalog[id], qty: items[id], total: catalog[id].price * items[id] };
      });
    },
    count: function () {
      return this.lines().reduce(function (n, l) { return n + l.qty; }, 0);
    },
    subtotal: function () {
      return this.lines().reduce(function (n, l) { return n + l.total; }, 0);
    },
    message: function () {
      var out = ["Hello " + window.SITE_CONFIG.name + "! I'd like to order:", ""];
      this.lines().forEach(function (l, i) {
        out.push((i + 1) + ". " + l.item.name + " x " + l.qty + " = " + rupees.format(l.total));
      });
      out.push("", "Total: " + rupees.format(this.subtotal()), "", "(Sent from the FLAME & FORK demo website)");
      return out.join("\n");
    },
    whatsappUrl: function (text) {
      var num = String(window.SITE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
      return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
    }
  };
})();

/* Page behaviour: navigation, menu rendering, cart drawer, forms, animations. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var cfg = window.SITE_CONFIG, Cart = window.Cart;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var toastTimer;
  function toast(text) {
    var t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* If a remote photo can't load, show a local placeholder instead of a broken icon */
  function fallbackImage(img) {
    if (img.dataset.failed || !img.getAttribute("src")) return;
    img.dataset.failed = "1";
    img.src = "assets/photo-fallback.svg";
  }
  document.addEventListener("error", function (e) {
    if (e.target.tagName === "IMG") fallbackImage(e.target);
  }, true);

  /* The fallback hero photo is only downloaded if WebGL is unavailable */
  var stage = $("#burger-stage"), fb = $(".fb-burger");
  new MutationObserver(function () {
    if (stage.classList.contains("no-webgl") && !fb.src) fb.src = fb.dataset.src;
  }).observe(stage, { attributes: true, attributeFilter: ["class"] });

  /* ---------- config-driven text and links ---------- */
  $$("[data-config]").forEach(function (n) { n.textContent = cfg[n.dataset.config]; });
  $("#map-link").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(cfg.mapQuery);
  $("#year").textContent = new Date().getFullYear();
  $$("[data-social]").forEach(function (a) {
    var url = cfg.social[a.dataset.social];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else a.addEventListener("click", function (e) {
      e.preventDefault();
      toast("Demo link. Add your profile URL in js/config.js.");
    });
  });

  /* ---------- navigation ---------- */
  var nav = $("#nav"), links = $("#links"), toggle = $("#menu-toggle");
  function setNav(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }
  toggle.addEventListener("click", function () { setNav(!links.classList.contains("open")); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("click", function (e) { if (!e.target.closest("#nav")) setNav(false); });

  var sections = $$("#links a").map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 30);
    var current = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) current = s; });
    $$("#links a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current.id); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- menu + offers ---------- */
  function card(item, isOffer) {
    var c = el("article", isOffer ? "offer" : "dish");
    if (isOffer) c.appendChild(el("span", "tag", item.tag));
    else c.dataset.category = item.category;
    var ph = el("div", "photo"), img = el("img");
    img.loading = "lazy"; img.decoding = "async"; img.width = 640; img.height = 480;
    img.alt = item.name; img.src = item.image;
    ph.appendChild(img); c.appendChild(ph);
    var body = el("div", "dish-body"), title = el("div", "dish-title");
    title.appendChild(el("h3", "", item.name));
    if (!isOffer) {
      var d = el("span", "diet" + (item.veg ? "" : " nonveg"));
      d.setAttribute("role", "img");
      d.setAttribute("aria-label", item.veg ? "Vegetarian" : "Contains meat or egg");
      d.title = d.getAttribute("aria-label");
      title.appendChild(d);
    }
    body.appendChild(title);
    body.appendChild(el("p", "", item.desc));
    var foot = el("div", "dish-foot"), price = el("span", "price", Cart.money(item.price));
    if (item.was) price.appendChild(el("s", "", Cart.money(item.was)));
    var btn = el("button", "add", "Add to Order");
    btn.type = "button"; btn.dataset.add = item.id;
    btn.setAttribute("aria-label", "Add " + item.name + " to order");
    foot.appendChild(price); foot.appendChild(btn);
    body.appendChild(foot); c.appendChild(body);
    return c;
  }

  var grid = $("#menu-grid"), filters = $("#filters");
  window.MENU.forEach(function (i) { grid.appendChild(card(i, false)); });
  window.OFFERS.forEach(function (i) { $("#offer-grid").appendChild(card(i, true)); });
  window.CATEGORIES.forEach(function (name, i) {
    var b = el("button", "chip", name);
    b.type = "button";
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", function () {
      $$(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $$(".dish").forEach(function (d) { d.hidden = name !== "All" && d.dataset.category !== name; });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
    filters.appendChild(b);
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    Cart.add(b.dataset.add);
    b.classList.add("added"); b.textContent = "Added";
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove("added"); b.textContent = "Add to Order"; }, 1200);
    $$("[data-cart-count]").forEach(function (c) {
      c.classList.add("bump");
      setTimeout(function () { c.classList.remove("bump"); }, 300);
    });
  });

  /* ---------- cart drawer ---------- */
  var drawer = $("#drawer"), scrim = $("#scrim"), opener = null;
  var background = [nav, $("#main"), $(".footer")];
  function openCart(e) {
    opener = e && e.currentTarget;
    setNav(false);
    drawer.inert = false;
    drawer.classList.add("open");
    scrim.hidden = false;
    document.body.classList.add("locked");
    background.forEach(function (n) { n.inert = true; });
    setTimeout(function () { $("#close-cart").focus(); }, 60);
  }
  function closeCart() {
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open");
    drawer.inert = true;
    scrim.hidden = true;
    document.body.classList.remove("locked");
    background.forEach(function (n) { n.inert = false; });
    if (opener) opener.focus({ preventScroll: true });
  }
  $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", openCart); });
  $("#close-cart").addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeCart(); setNav(false); }
  });
  $("#browse-menu").addEventListener("click", function () {
    opener = null;
    closeCart();
    $("#menu").scrollIntoView();
  });

  var list = $("#cart-list"), status = $("#order-status");
  function renderCart() {
    var lines = Cart.lines(), n = Cart.count();
    $$("[data-cart-count]").forEach(function (c) { c.textContent = n; });
    $("#cart-empty").hidden = n > 0;
    $("#cart-foot").hidden = n === 0;
    status.textContent = "";
    resetClear();
    list.textContent = "";
    lines.forEach(function (l) {
      var li = el("li", "cart-item"), img = el("img");
      img.src = l.item.image; img.alt = "";
      var mid = el("div");
      mid.appendChild(el("h4", "", l.item.name));
      mid.appendChild(el("span", "unit", Cart.money(l.item.price) + " each"));
      var q = el("div"), box = el("div", "qty");
      [["−", -1, "Decrease"], null, ["+", 1, "Increase"]].forEach(function (s) {
        if (!s) return box.appendChild(el("output", "", String(l.qty)));
        var b = el("button", "", s[0]);
        b.type = "button";
        b.dataset.id = l.item.id; b.dataset.delta = s[1];
        b.setAttribute("aria-label", s[2] + " quantity of " + l.item.name);
        box.appendChild(b);
      });
      q.appendChild(box); mid.appendChild(q);
      var side = el("div", "line-side");
      side.appendChild(el("strong", "", Cart.money(l.total)));
      var rm = el("button", "btn-text", "Remove");
      rm.type = "button"; rm.dataset.remove = l.item.id;
      rm.setAttribute("aria-label", "Remove " + l.item.name);
      side.appendChild(rm);
      li.appendChild(img); li.appendChild(mid); li.appendChild(side);
      list.appendChild(li);
    });
    $("[data-summary-items]").textContent = n + (n === 1 ? " item" : " items");
    $("[data-subtotal]").textContent = Cart.money(Cart.subtotal());
  }
  list.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var id = b.dataset.id, d = b.dataset.delta;
    if (b.dataset.remove) Cart.remove(b.dataset.remove);
    else if (id) Cart.change(id, Number(d));
    // the list was re-rendered, so put keyboard focus somewhere sensible
    var again = id && list.querySelector('[data-id="' + id + '"][data-delta="' + d + '"]');
    (again || $("#close-cart")).focus();
  });

  var clearBtn = $("#clear-cart"), clearTimer;
  function resetClear() {
    clearTimeout(clearTimer);
    delete clearBtn.dataset.armed;
    clearBtn.textContent = "Clear order";
  }
  clearBtn.addEventListener("click", function () {
    if (clearBtn.dataset.armed) { Cart.clear(); $("#close-cart").focus(); return; }
    clearBtn.dataset.armed = "1";
    clearBtn.textContent = "Tap again to clear everything";
    clearTimer = setTimeout(resetClear, 3500);
  });
  Cart.onChange(renderCart);

  /* ---------- WhatsApp ---------- */
  function openWhatsApp(text) {
    window.open(Cart.whatsappUrl(text), "_blank", "noopener");
  }
  $("#order-wa").addEventListener("click", function () {
    if (!Cart.count()) return;
    openWhatsApp(Cart.message());
    status.textContent = "Trying to open WhatsApp in a new tab. Your order is not placed until you press Send there." +
      (cfg.whatsappNumber ? "" : " Demo mode: no restaurant number is set, so WhatsApp will ask you to pick a chat.");
  });
  $("#contact-wa").addEventListener("click", function () {
    openWhatsApp("Hello " + cfg.name + "! I have a question.");
  });

  /* ---------- demo contact form ---------- */
  var form = $("#contact-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = null;
    ["name", "email", "message"].forEach(function (k) {
      var f = form.elements[k];
      var ok = f.value.trim() !== "" && f.validity.valid;
      f.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = f;
    });
    var out = $("#form-status");
    if (bad) {
      out.textContent = bad.name === "email" ? "Enter a valid email address, like name@example.com." : "Fill in your " + bad.name + " to continue.";
      bad.focus();
    } else {
      out.textContent = "Your details look right. This is a demo, so nothing was sent or stored. To reach the restaurant, use the WhatsApp button.";
    }
  });

  /* ---------- scroll animation (GSAP), skipped for reduced motion ---------- */
  if (window.gsap && window.ScrollTrigger && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 28, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", clearProps: "all" });
    gsap.from(".badge", { scale: 0.85, opacity: 0, duration: 0.9, delay: 0.7, stagger: 0.18, ease: "power3.out", clearProps: "all" });
    gsap.to(".hero-copy", { y: -70, opacity: 0.25, ease: "none", immediateRender: false, scrollTrigger: { trigger: "#home", start: "35% top", end: "bottom top", scrub: true } });
    $$(".reveal").forEach(function (n) {
      gsap.from(n, { y: 34, opacity: 0, duration: 0.9, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: n, start: "top 88%", once: true } });
    });
    gsap.fromTo(".about-inset", { y: 50 }, { y: -40, ease: "none", scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".offer", { y: 50, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: "#offer-grid", start: "top 85%", once: true } });
  }
})();

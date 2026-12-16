/* =========================================================
   FLAME & FORK: 3D hero burger
   Everything here is modelled in code with Three.js, so there
   are no 3D model files to download, license or lose.
   If WebGL is unavailable, the CSS fallback in the HTML shows.
   ========================================================= */
(function () {
  "use strict";

  var stage = document.getElementById("burger-stage");
  if (!stage) return;

  function useFallback() {
    stage.classList.add("no-webgl");
  }
  if (!window.THREE) return useFallback();

  var T = THREE;
  var probe = document.createElement("canvas");
  if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return useFallback();

  var renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    return useFallback();
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var small = window.matchMedia("(max-width: 820px)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.appendChild(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost", useFallback);

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 1.25, 10.5);

  /* ---------- deterministic randomness + canvas textures ---------- */
  var seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function texture(size, draw) {
    var c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  function speckle(base, colors, count, rMin, rMax) {
    return texture(512, function (g, s) {
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);
      for (var i = 0; i < count; i++) {
        g.globalAlpha = 0.12 + rnd() * 0.45;
        g.fillStyle = colors[(rnd() * colors.length) | 0];
        g.beginPath();
        g.arc(rnd() * s, rnd() * s, rMin + rnd() * (rMax - rMin), 0, 7);
        g.fill();
      }
    });
  }

  /* ---------- environment light (soft studio reflections) ---------- */
  (function () {
    var env = new T.Scene();
    env.background = new T.Color(0x140c08);
    function panel(color, strength, x, y, z, w, h) {
      var m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(strength), side: T.DoubleSide })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      env.add(m);
    }
    panel(0xffe2bd, 4, 0, 8, 3, 9, 6);
    panel(0xff7a22, 3, -8, 1, -3, 5, 8);
    panel(0xffb04a, 2, 8, 2, 2, 4, 7);
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();
  })();

  var key = new T.DirectionalLight(0xffe0b8, 2.3);
  key.position.set(4, 7, 5);
  key.castShadow = !small;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  var rim = new T.DirectionalLight(0xff6a1a, 2.6);
  rim.position.set(-6, 2, -4);
  scene.add(rim);
  scene.add(new T.HemisphereLight(0xffd9b0, 0x2a1308, 0.35));

  /* ---------- materials ---------- */
  function mat(o) {
    o.envMapIntensity = o.envMapIntensity || 0.75;
    return new T.MeshPhysicalMaterial(o);
  }
  var bunTex = speckle("#c87524", ["#8f4310", "#e9a24b", "#a85716", "#f0b765"], 900, 3, 26);
  var bunMat = mat({ map: bunTex, bumpMap: bunTex, bumpScale: 0.025, roughness: 0.43, clearcoat: 0.45, clearcoatRoughness: 0.38 });
  var crumbTex = speckle("#efc98d", ["#c99149", "#fae2b4", "#a96f2e"], 1400, 2, 9);
  var crumbMat = mat({ map: crumbTex, roughness: 0.95 });
  var meatTex = speckle("#4a2013", ["#1c0905", "#7d3b1d", "#2e1109", "#9b5a2e"], 2200, 2, 15);
  var meatMat = mat({ map: meatTex, bumpMap: meatTex, bumpScale: 0.07, roughness: 0.68, clearcoat: 0.3, clearcoatRoughness: 0.5 });
  var cheeseMat = mat({ color: 0xf6a610, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25, side: T.DoubleSide });
  var leafTex = speckle("#5f9b1e", ["#2f6410", "#a5cf4d", "#437d12"], 900, 3, 22);
  var leafMat = mat({ map: leafTex, roughness: 0.52, clearcoat: 0.3, side: T.DoubleSide });
  var tomatoTex = texture(512, function (g, s) {
    var c = s / 2;
    g.fillStyle = "#c92313"; g.fillRect(0, 0, s, s);
    var grd = g.createRadialGradient(c, c, 10, c, c, c);
    grd.addColorStop(0, "#f58a68"); grd.addColorStop(0.55, "#e33b22"); grd.addColorStop(1, "#b31b0c");
    g.fillStyle = grd; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    for (var i = 0; i < 6; i++) {
      g.save(); g.translate(c, c); g.rotate(i * Math.PI / 3);
      g.fillStyle = "rgba(150,18,6,.6)";
      g.beginPath(); g.ellipse(0, -c * 0.6, c * 0.23, c * 0.27, 0, 0, 7); g.fill();
      g.fillStyle = "#f3cf83";
      for (var j = 0; j < 5; j++) {
        g.beginPath();
        g.ellipse((rnd() - 0.5) * c * 0.28, -c * (0.45 + rnd() * 0.3), 7, 12, rnd() * 3, 0, 7);
        g.fill();
      }
      g.restore();
    }
  });
  var tomatoFace = mat({ map: tomatoTex, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });
  var tomatoSkin = mat({ color: 0xb51d0e, roughness: 0.25, clearcoat: 1 });
  var onionMat = mat({ color: 0x8e2f6e, roughness: 0.38, clearcoat: 0.6, envMapIntensity: 0.35 });
  var seedMat = mat({ color: 0xf7e4b7, roughness: 0.5, clearcoat: 0.3 });

  function shadowed(o) {
    o.traverse(function (n) {
      if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; }
    });
    return o;
  }

  /* ---------- ingredient builders ---------- */
  function lathe(points, material, seg) {
    var curve = new T.SplineCurve(points.map(function (p) { return new T.Vector2(p[0], p[1]); }));
    return new T.Mesh(new T.LatheGeometry(curve.getPoints(48), seg || (small ? 56 : 96)), material);
  }

  function topBun() {
    var g = new T.Group();
    g.add(lathe([[0.01, 0], [1.2, 0], [1.46, 0.09], [1.51, 0.3], [1.36, 0.66], [0.98, 0.98], [0.5, 1.14], [0.01, 1.18]], bunMat));
    var base = new T.Mesh(new T.CircleGeometry(1.2, 64), crumbMat);
    base.rotation.x = Math.PI / 2; base.position.y = -0.004; g.add(base);
    var n = small ? 70 : 130;
    var seeds = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), seedMat, n);
    var profile = new T.SplineCurve([[1.5, 0.34], [1.36, 0.66], [0.98, 0.98], [0.5, 1.14], [0.02, 1.18]].map(function (p) { return new T.Vector2(p[0], p[1]); }));
    var d = new T.Object3D(), up = new T.Vector3(0, 0, 1);
    for (var i = 0; i < n; i++) {
      var t = Math.pow(rnd(), 0.75), p = profile.getPoint(t), tg = profile.getTangent(t);
      var a = rnd() * Math.PI * 2;
      var normal = new T.Vector3(tg.y * Math.cos(a), -tg.x, tg.y * Math.sin(a)).normalize();
      d.position.set(p.x * Math.cos(a), p.y, p.x * Math.sin(a)).addScaledVector(normal, 0.012);
      d.quaternion.setFromUnitVectors(up, normal);
      d.rotateZ(rnd() * 6);
      d.scale.set(0.042, 0.075, 0.026);
      d.updateMatrix();
      seeds.setMatrixAt(i, d.matrix);
    }
    g.add(seeds);
    return shadowed(g);
  }

  function bottomBun() {
    var g = new T.Group();
    g.add(lathe([[0.01, 0], [1.2, 0], [1.42, 0.1], [1.46, 0.3], [1.38, 0.47], [1.2, 0.52]], bunMat));
    var top = new T.Mesh(new T.CircleGeometry(1.21, 64), crumbMat);
    top.rotation.x = -Math.PI / 2; top.position.y = 0.52; g.add(top);
    return shadowed(g);
  }

  function patty() {
    var geo = new T.CylinderGeometry(1.48, 1.45, 0.42, small ? 56 : 96, 6);
    var p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      var w = 1 + 0.035 * Math.sin(a * 9 + y * 11) + 0.025 * Math.sin(a * 23 - y * 19);
      var bulge = 1 + 0.06 * Math.cos(y * 7);
      p.setXYZ(i, x * w * bulge, y + 0.035 * Math.sin(x * 7) * Math.cos(z * 6), z * w * bulge);
    }
    geo.computeVertexNormals();
    return shadowed(new T.Mesh(geo, meatMat));
  }

  function cheese(size, melt) {
    var geo = new T.PlaneGeometry(size, size, 40, 40);
    geo.rotateX(-Math.PI / 2);
    var p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), z = p.getZ(i), r = Math.sqrt(x * x + z * z);
      if (melt) {
        var over = Math.max(0, r - 1.4);
        var k = over > 0 ? (1.4 + 0.2 * (1 - Math.exp(-over * 3))) / r : 1;
        p.setXYZ(i, x * k, -Math.min(0.72, over * 1.25) + 0.015, z * k);
      } else {
        p.setY(i, 0.12 * Math.sin(x * 2.2) + 0.08 * Math.cos(z * 2.6));
      }
    }
    geo.computeVertexNormals();
    return shadowed(new T.Mesh(geo, cheeseMat));
  }

  function lettuce(radius, loose) {
    var f1 = loose ? 5 : 13, f2 = loose ? 9 : 29, amp = loose ? 0.6 : 1;
    var geo = new T.RingGeometry(0.02, radius, 120, 14);
    geo.rotateX(-Math.PI / 2);
    var p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.sqrt(x * x + z * z) / radius;
      var k = 1 + 0.09 * r * Math.sin(a * 7) + 0.05 * r * Math.sin(a * 17);
      p.setXYZ(i, x * k, Math.pow(r, 3) * amp * (0.19 * Math.sin(a * f1) + 0.1 * Math.sin(a * f2) - 0.08), z * k);
    }
    geo.computeVertexNormals();
    return shadowed(new T.Mesh(geo, leafMat));
  }

  function tomato(r) {
    return shadowed(new T.Mesh(new T.CylinderGeometry(r, r, 0.17, 56), [tomatoSkin, tomatoFace, tomatoFace]));
  }

  function onion(r) {
    var m = new T.Mesh(new T.TorusGeometry(r, r * 0.13, 14, 72), onionMat);
    m.rotation.x = Math.PI / 2;
    m.scale.z = 0.75;
    var g = new T.Group();
    g.add(m);
    return shadowed(g);
  }

  /* ---------- assemble the burger (bottom to top) ---------- */
  var rig = new T.Group();      // position on screen + parallax
  var burger = new T.Group();   // spin + float
  rig.add(burger);
  scene.add(rig);

  var layers = [];
  function layer(obj, y, spread) {
    obj.position.y = y - 1.35;
    burger.add(obj);
    layers.push({ obj: obj, y: y - 1.35, spread: spread });
  }
  layer(bottomBun(), 0, -1.25);
  layer(lettuce(1.72), 0.62, -0.78);
  layer(patty(), 0.84, -0.3);
  layer(cheese(3.15, true), 1.065, 0.15);
  var toms = new T.Group();
  [[-0.58, 0.35], [0.66, 0.4], [0.02, -0.68]].forEach(function (q) {
    var t = tomato(0.72);
    t.position.set(q[0], 0, q[1]);
    t.rotation.y = rnd() * 3;
    toms.add(t);
  });
  layer(toms, 1.19, 0.6);
  var rings = new T.Group();
  [[-0.5, -0.1, 0.62], [0.55, 0.05, 0.7]].forEach(function (q) {
    var o = onion(q[2]);
    o.position.set(q[0], 0, q[1]);
    rings.add(o);
  });
  layer(rings, 1.35, 0.98);
  layer(topBun(), 1.45, 1.4);

  /* ---------- floating ingredients ---------- */
  var floaters = [];
  function floater(obj, x, y, z, s) {
    obj.scale.setScalar(s);
    obj.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    obj.traverse(function (n) { if (n.isMesh) n.castShadow = false; });
    rig.add(obj);
    floaters.push({ obj: obj, x: x, y: y, z: z, ph: rnd() * 6, sp: 0.35 + rnd() * 0.45, rx: (rnd() - 0.5) * 0.45, ry: (rnd() - 0.5) * 0.6 });
  }
  floater(tomato(0.72), -2.55, 1.55, 0.3, 0.62);
  floater(tomato(0.72), 2.65, -1.35, 1.1, 0.55);
  floater(lettuce(1.2, true), 2.5, 1.85, -0.6, 0.58);
  floater(lettuce(1.2, true), -2.35, -1.65, 0.8, 0.55);
  floater(cheese(1.5, false), -2.9, 0.05, -1.2, 0.58);
  floater(cheese(1.5, false), 2.85, 0.3, -1.6, 0.6);
  floater(onion(0.7), 1.45, 2.55, 0.5, 0.62);
  floater(onion(0.7), -1.25, -2.45, 1.2, 0.6);
  var seedGeo = new T.SphereGeometry(1, 8, 6);
  for (var i = 0; i < (small ? 12 : 28); i++) {
    var s = new T.Mesh(seedGeo, seedMat);
    floater(s, (rnd() - 0.5) * 7, (rnd() - 0.5) * 6, (rnd() - 0.3) * 3, 1);
    s.scale.set(0.045, 0.08, 0.028);
  }
  var crumbGeo = new T.IcosahedronGeometry(1, 0);
  var herbMat = mat({ color: 0x3f7a12, roughness: 0.7 });
  for (var j = 0; j < (small ? 10 : 24); j++) {
    floater(new T.Mesh(crumbGeo, j % 2 ? herbMat : bunMat), (rnd() - 0.5) * 7, (rnd() - 0.5) * 6, (rnd() - 0.3) * 3, 0.025 + rnd() * 0.035);
  }

  /* ---------- glowing embers ---------- */
  var emberCount = small ? 45 : 120;
  var emberPos = new Float32Array(emberCount * 3);
  for (var e = 0; e < emberCount; e++) {
    emberPos[e * 3] = (rnd() - 0.5) * 11;
    emberPos[e * 3 + 1] = (rnd() - 0.5) * 8;
    emberPos[e * 3 + 2] = -4 + rnd() * 5;
  }
  var emberGeo = new T.BufferGeometry();
  emberGeo.setAttribute("position", new T.BufferAttribute(emberPos, 3));
  var dot = texture(64, function (g) {
    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,230,170,1)");
    grd.addColorStop(0.25, "rgba(255,140,40,.7)");
    grd.addColorStop(1, "rgba(255,90,0,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  });
  var embers = new T.Points(emberGeo, new T.PointsMaterial({ size: 0.13, map: dot, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.85 }));
  rig.add(embers);

  /* ---------- sizing ---------- */
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 1 ? 10.5 / Math.max(camera.aspect, 0.72) : 10.5;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    draw();
  }

  /* ---------- interaction ---------- */
  var mouse = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  window.addEventListener("pointermove", function (ev) {
    if (ev.pointerType === "touch") return;
    mouse.x = ev.clientX / window.innerWidth - 0.5;
    mouse.y = ev.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  var scrollAmount = 0, scrollEased = 0;
  function readScroll() {
    var hero = document.getElementById("home");
    scrollAmount = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.6)));
  }
  window.addEventListener("scroll", readScroll, { passive: true });
  readScroll();

  /* ---------- animation loop ---------- */
  var time = 0, last = 0, raf = 0, visible = true;

  function draw() {
    var still = reduced.matches;
    var open = still ? 0 : scrollEased * scrollEased * (3 - 2 * scrollEased);
    burger.rotation.y = 0.5 + time * 0.16 + open * 0.8;
    burger.rotation.z = still ? -0.06 : -0.06 + Math.sin(time * 0.5) * 0.025;
    burger.position.y = Math.sin(time * 0.9) * 0.12;
    burger.scale.setScalar(1 - open * 0.2);
    layers.forEach(function (l) { l.obj.position.y = l.y + l.spread * open * 0.85; });
    floaters.forEach(function (f) {
      f.obj.position.set(
        f.x * (1 + open * 0.3) + eased.x * f.z * 0.55,
        f.y + Math.sin(time * f.sp + f.ph) * 0.2 - eased.y * f.z * 0.4,
        f.z
      );
    });
    rig.rotation.y = eased.x * 0.35;
    rig.rotation.x = eased.y * 0.22;
    embers.position.y = Math.sin(time * 0.18) * 0.3;
    embers.rotation.z = time * 0.012;
    renderer.render(scene, camera);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    floaters.forEach(function (f) {
      f.obj.rotation.x += f.rx * dt;
      f.obj.rotation.y += f.ry * dt;
    });
    eased.x += (mouse.x - eased.x) * 0.05;
    eased.y += (mouse.y - eased.y) * 0.05;
    scrollEased += (scrollAmount - scrollEased) * 0.09;
    draw();
  }

  function sync() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (reduced.matches) return draw();          // one still frame
    if (visible && !document.hidden) raf = requestAnimationFrame(tick);
  }

  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener("visibilitychange", sync);
  if (reduced.addEventListener) reduced.addEventListener("change", sync);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize", resize);

  resize();
  stage.classList.add("is-ready");
  sync();
})();

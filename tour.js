/* =========================================================
   Photo and Cultural Tour page
   ========================================================= */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Option A: highlight the day you're reading in the side rail ---------- */
  var rail = $(".ta-rail");
  if (rail && "IntersectionObserver" in window) {
    var links = $$(".ta-rail-link", rail);
    var ind = document.createElement("span");   // one pill that slides between days (desktop)
    ind.className = "ta-rail-ind";
    rail.insertBefore(ind, rail.firstChild);
    var mark = function (id) {
      links.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("on", on);
        if (!on) return;
        ind.style.transform = "translateY(" + a.offsetTop + "px)";
        ind.style.height = a.offsetHeight + "px";
        ind.classList.add("show");
        if (rail.scrollWidth > rail.clientWidth) {   // phone: keep the active chip in view
          rail.scrollTo({ left: a.offsetLeft - rail.clientWidth / 2 + a.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    };
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    $$(".ta-day").forEach(function (d) { obs.observe(d); });
  }

  /* ---------- Option A, design review: switch the Day 2 style (also ?d2=cards|line|board) ---------- */
  var d2 = $("[data-d2-target]");
  if (d2) {
    var d2Btns = $$("[data-d2]");
    var setD2 = function (style) {
      d2.classList.remove("s-cards", "s-line", "s-board");
      d2.classList.add("s-" + style);
      d2Btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.d2 === style)); });
    };
    d2Btns.forEach(function (b) { b.addEventListener("click", function () { setD2(b.dataset.d2); drawLine(); }); });

    /* Timeline style: one continuous line through every step. Within a row it runs straight;
       at the end of a row it turns down and back across to the first step of the next row. */
    var NS = "http://www.w3.org/2000/svg";
    var lineSvg = document.createElementNS(NS, "svg");
    lineSvg.setAttribute("class", "jl-svg");
    lineSvg.setAttribute("aria-hidden", "true");
    d2.insertBefore(lineSvg, d2.firstChild);
    var steps = $$(".jc", d2);
    var drawLine = function () {
      if (!d2.classList.contains("s-line")) return;
      var box = d2.getBoundingClientRect(), list = $(".journey", d2).getBoundingClientRect();
      lineSvg.setAttribute("width", box.width);
      lineSvg.setAttribute("height", box.height);
      var pts = steps.map(function (s) {
        var r = $(".jc-icon", s).getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, top: s.getBoundingClientRect().top - box.top };
      });
      var right = list.right - box.left - 4, R = 16, html = "";
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], d;
        if (Math.abs(a.y - b.y) < 4) d = "M" + a.x + " " + a.y + " H" + b.x;                 // same row
        else if (Math.abs(a.x - b.x) < 4 && window.innerWidth <= 700) d = "M" + a.x + " " + a.y + " V" + b.y;   // phone: text sits beside the line
        else if (Math.abs(a.x - b.x) < 4) {                                                  // turn of the snake: a rounded bracket round the outside, clear of the text
          var onRight = a.x > (list.left + list.width / 2 - box.left);
          var ex = onRight ? right : a.x - 44, s = onRight ? 1 : -1;
          d = "M" + a.x + " " + a.y + " H" + (ex - s * R) + " Q" + ex + " " + a.y + " " + ex + " " + (a.y + R) +
              " V" + (b.y - R) + " Q" + ex + " " + b.y + " " + (ex - s * R) + " " + b.y + " H" + b.x;
        }
        else {                                                                               // wrap to the next row
          var gy = b.top - 28;
          d = "M" + a.x + " " + a.y + " H" + (right - R) + " Q" + right + " " + a.y + " " + right + " " + (a.y + R) +
              " V" + (gy - R) + " Q" + right + " " + gy + " " + (right - R) + " " + gy +
              " H" + (b.x + R) + " Q" + b.x + " " + gy + " " + b.x + " " + (gy + R) + " V" + b.y;
        }
        html += '<path class="jl' + (i === pts.length - 2 ? " jl-leg" : "") + '" d="' + d + '"/>';   // only the way into the last step is green
      }
      lineSvg.innerHTML = html;
    };
    window.addEventListener("resize", drawLine);
    if ("ResizeObserver" in window) new ResizeObserver(drawLine).observe(d2);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLine);

    var q = (location.search.match(/[?&]d2=(cards|line|board)/) || [])[1];
    if (q) setD2(q);
    drawLine();
  }

  /* ---------- Option A, design review: switch the Day 5 design (also ?d5=window|clock|postcard) ---------- */
  var d5 = $("[data-d5-target]");
  if (d5) {
    var d5Btns = $$("[data-d5]");
    var setD5 = function (v) {
      d5.setAttribute("data-active", v);
      d5Btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.d5 === v)); });
    };
    d5Btns.forEach(function (b) { b.addEventListener("click", function () { setD5(b.dataset.d5); }); });
    var q5 = (location.search.match(/[?&]d5=(window|clock|postcard)/) || [])[1];
    if (q5) setD5(q5);
  }

  /* ---------- Option A: the real route map (Leaflet + OpenStreetMap tiles, shown in light grey) ---------- */
  var mapEl = $("#tour-map");
  if (mapEl && window.L) {
    var touch = window.matchMedia("(hover: none)").matches;
    var map = L.map(mapEl, {
      zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false,
      attributionControl: true, zoomSnap: 0.25
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    L.control.zoom({ position: "topright" }).addTo(map);

    var GES = [6.0580, 125.0960], MARBEL = [6.5000, 124.8440], SURALLAH = [6.3750, 124.7480], SEBU = [6.2260, 124.7120],
        MATUTUM = [6.3600, 125.0750], MANILA = [14.5086, 121.0198];
    var road = window.TOUR_ROAD || [GES, MARBEL, SURALLAH, SEBU];
    // the flight in from Manila (it continues off the top of the map)
    L.polyline([MANILA, GES], { color: "#143f28", weight: 2, opacity: .55, dashArray: "2 8", lineCap: "round" }).addTo(map);
    // the drive along the real roads: GenSan -> Koronadal (Marbel) -> Surallah -> Lake Sebu
    L.polyline(road, { color: "#ffffff", weight: 8, opacity: .9, lineCap: "round", lineJoin: "round" }).addTo(map);
    L.polyline(road, { color: "#1f5e3b", weight: 4, opacity: 1, lineCap: "round", lineJoin: "round" }).addTo(map);
    // Mount Matutum: a landmark you see on the Day 8 walk, not a stop
    L.marker(MATUTUM, { keyboard: false, interactive: false, icon: L.divIcon({
      className: "jmk-peak", iconSize: [22, 18], iconAnchor: [11, 16],
      html: '<svg viewBox="0 0 22 18" width="22" height="18" aria-hidden="true"><path d="M1 17 9 3l3 5 2-3 7 12z" fill="#9a5c00"/></svg><span>Mount Matutum<small>Day 8 sunrise view</small></span>'
    }) }).addTo(map);

    var pin = function (ll, n, day, name, side, home) {
      var size = home ? 46 : 24;
      L.marker(ll, {
        keyboard: false, interactive: false,
        icon: L.divIcon({
          className: "jmk jmk-" + side + (home ? " is-home" : ""), iconSize: [size, size], iconAnchor: [size / 2, size / 2],
          html: '<span class="jmk-num">' + n + '</span><span class="jmk-label"><small>' + day + '</small><b>' + name + '</b></span>'
        })
      }).addTo(map);
    };
    pin(GES, 3, "Day 2 · airport", "General Santos", "l");
    pin(MARBEL, 4, "via, 1 hr from GenSan", "Koronadal (Marbel)", "r");
    pin(SURALLAH, 5, "via, 20 min", "Surallah", "r");
    pin(SEBU, 6, "Sebu Sanctuary · Days 2 – 9", "Lake Sebu", "r", true);

    // the first two stops are far off this map: shown as a note in the corner
    var Flights = L.Control.extend({
      onAdd: function () {
        var d = L.DomUtil.create("div", "jmk-flights");
        d.innerHTML = '<span><i>1</i>Perth <small>Day 1</small></span><span class="jmk-arrow">&rarr;</span><span><i>2</i>Manila <small>Day 2</small></span><span class="jmk-arrow">&darr;</span>';
        return d;
      }
    });
    new Flights({ position: "topleft" }).addTo(map);

    var fit = function () {
      map.invalidateSize();
      var small = mapEl.clientWidth < 500;
      map.fitBounds(small ? L.latLngBounds(road) : L.latLngBounds(road).extend(MATUTUM),
        small ? { paddingTopLeft: [70, 64], paddingBottomRight: [70, 24] } : { paddingTopLeft: [40, 80], paddingBottomRight: [150, 40] });
    };
    fit();
    window.addEventListener("resize", fit);
  }

  /* ---------- Option A days: "See photos" opens that day's photos in the pop-up ---------- */
  $$("[data-open-day]").forEach(function (b) {
    b.addEventListener("click", function () {
      var first = $(".dx-block .zoomable", b.closest(".dx"));
      if (first) first.click();
    });
  });

  /* Option A photo breaks: the photo is pinned in place with CSS (see tour.css), no script needed */

  /* ---------- Option A: the join band settles when it comes into view ---------- */
  var join = $(".tour-a .tour-join");
  if (join && "IntersectionObserver" in window) {
    new IntersectionObserver(function (en, o) {
      if (en[0].isIntersecting) { join.classList.add("in-view"); o.disconnect(); }
    }, { threshold: .25 }).observe(join);
  }

  /* ---------- Option C: pick a day ---------- */
  var planner = $("[data-tc-days]");
  if (planner) {
    var tabs = $$(".tc-tab", planner), panels = $$(".tc-panel", planner), now = 0;
    var select = function (i, focus) {
      now = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach(function (t, k) {
        var on = k === now;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        if (!on) $$("video", panels[k]).forEach(function (v) { v.pause(); });
      });
      var tab = tabs[now];
      if (focus) tab.focus();
      var strip = tab.parentElement;
      if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tab.offsetLeft - 16, behavior: "smooth" });
      var v = $("video[data-autoplay]", panels[now]);
      if (v) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select(now + k, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); }
        if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    $$("[data-day-step]", planner).forEach(function (b) {
      b.addEventListener("click", function () {
        select(now + parseInt(b.dataset.dayStep, 10));
        var top = planner.getBoundingClientRect().top + window.scrollY - 90;
        if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
    // photo thumbnails swap the big photo
    panels.forEach(function (panel) {
      var main = $(".tc-main", panel), big = $("img", main), vid = $("video", main);
      $$(".tc-thumb", panel).forEach(function (th, k) {
        th.addEventListener("click", function () {
          $$(".tc-thumb", panel).forEach(function (o) { o.classList.toggle("on", o === th); });
          big.src = th.dataset.src; big.alt = th.dataset.alt;
          if (vid) { vid.style.display = k === 0 ? "" : "none"; if (k !== 0) vid.pause(); }
        });
      });
    });
    var m = location.hash.match(/^#day-(\d+)$/);
    select(m ? parseInt(m[1], 10) - 1 : 0);
  }
})();

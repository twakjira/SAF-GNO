(function () {
  "use strict";

  var METHODS = [
    { key: "k0", name: "SAF-GNO", k: 0 },
    { key: "amg0", name: "AMG-PCG", k: 0 },
    { key: "amg2", name: "AMG-PCG", k: 2 }
  ];
  var FILL = ["#E6E6E6", "#44AA99", "#882255"];
  var MAP = { left: 74, right: 10, top: 40, row: 46, gap: 4, foot: 46 };

  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      [].forEach.call(els, function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) { if (r.isIntersecting) { r.target.classList.add("in"); io.unobserve(r.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    [].forEach.call(els, function (e) { io.observe(e); });
    setTimeout(function () { [].forEach.call(els, function (e) { e.classList.add("in"); }); }, 1200);
  }

  function nav() {
    var links = [].slice.call(document.querySelectorAll(".navlink"));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    function mark() {
      var y = window.scrollY + 120, best = 0;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) best = i; });
      links.forEach(function (a, i) { a.classList.toggle("active", i === best); });
    }
    window.addEventListener("scroll", mark, { passive: true });
    mark();
  }

  function tables() {
    [].forEach.call(document.querySelectorAll("table[data-sortable]"), function (tb) {
      var body = tb.tBodies[0];
      var heads = [].slice.call(tb.tHead.rows[0].cells);
      var lower = (tb.getAttribute("data-lower") || "").split(",").map(Number);
      var plain = (tb.getAttribute("data-plain") || "").split(",").map(Number);

      function bars() {
        heads.forEach(function (h, c) {
          if (c === 0 || plain.indexOf(c) >= 0) return;
          var cells = [].slice.call(body.rows).map(function (r) { return r.cells[c]; });
          var vals = cells.map(function (d) { return parseFloat(d.getAttribute("data-v")); });
          var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
          cells.forEach(function (d, i) {
            var bar = d.querySelector(".cellbar");
            var f = hi === lo ? 1 : (vals[i] - lo) / (hi - lo);
            if (lower.indexOf(c) >= 0) f = 1 - f;
            bar.style.width = (8 + 92 * f).toFixed(1) + "%";
          });
        });
      }

      heads.forEach(function (h, c) {
        h.classList.add("sortable");
        h.addEventListener("click", function () {
          var desc = !h.classList.contains("desc");
          heads.forEach(function (o) { o.classList.remove("asc", "desc"); });
          h.classList.add(desc ? "desc" : "asc");
          var rows = [].slice.call(body.rows);
          rows.sort(function (a, b) {
            var x = a.cells[c], y = b.cells[c];
            if (c === 0) return (desc ? -1 : 1) * x.textContent.localeCompare(y.textContent);
            return (desc ? 1 : -1) * (parseFloat(y.getAttribute("data-v")) - parseFloat(x.getAttribute("data-v")));
          });
          rows.forEach(function (r) { body.appendChild(r); });
        });
      });

      [].forEach.call(body.querySelectorAll("td"), function (d) {
        if (d.cellIndex === 0) return;
        d.setAttribute("data-v", parseFloat(d.textContent.replace(/,/g, "")));
        var b = document.createElement("span");
        b.className = "cellbar";
        b.style.width = "0%";
        d.appendChild(b);
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (rows, o) {
          rows.forEach(function (r) { if (r.isIntersecting) { bars(); o.disconnect(); } });
        }, { threshold: 0.15 }).observe(tb);
        setTimeout(bars, 1200);
      } else { bars(); }
    });
  }

  function label(m) { return m.name + ", <i>k</i> = " + m.k; }

  function viewer(data) {
    var root = document.getElementById("viewer");
    if (!root || !data.length) return;
    var get = function (id) { return root.querySelector("#" + id); };
    var dtabs = get("dtabs"), ftabs = get("ftabs"), thumbs = get("thumbs"), map = get("map"),
        building = get("building"), info = get("info"), count = get("count"), play = get("play"), playTxt = get("playtxt");
    var set = 0, item = 0, method = 0, split = 0.5, playing = false, timer = null;
    var span = 0;

    function measure() {
      MAP.width = map.parentNode.clientWidth < 520 ? 400 : 820;
      span = MAP.width - MAP.left - MAP.right;
    }

    function tab(parent, html, action) {
      var b = document.createElement("button");
      b.className = "tab";
      b.innerHTML = html;
      b.onclick = action;
      parent.appendChild(b);
    }
    data.forEach(function (d, i) { tab(dtabs, d.label, function () { set = i; item = 0; draw(); }); });
    METHODS.forEach(function (m, i) { tab(ftabs, label(m), function () { stop(); method = i; draw(); }); });

    function stop() { playing = false; clearInterval(timer); playTxt.textContent = "Cycle methods"; play.classList.remove("active"); }
    play.onclick = function () {
      if (playing) { stop(); draw(); return; }
      playing = true;
      playTxt.textContent = "Stop";
      play.classList.add("active");
      timer = setInterval(function () { method = (method + 1) % METHODS.length; draw(); }, 1400);
      draw();
    };

    function cells(states) {
      var out = "", n = states[0].length, w = span / n, gap = n > 12 ? 2 : 4;
      states.forEach(function (row, r) {
        for (var c = 0; c < n; c++) {
          out += '<rect x="' + (MAP.left + c * w + gap / 2).toFixed(1) + '" y="' + (MAP.top + r * MAP.row) + '" width="' + (w - gap).toFixed(1) +
                 '" height="' + (MAP.row - MAP.gap) + '" fill="' + FILL[+row.charAt(c)] + '"/>';
        }
      });
      return out;
    }

    function draw() {
      measure();
      var d = data[set], it = d.items[item], m = METHODS[method], n = it.states.ref[0].length;
      var bottom = MAP.top + d.limits.length * MAP.row, step = n > 12 ? 4 : 1, svg = "";
      svg += '<defs><clipPath id="wipe"><rect id="wiperect" y="0" height="' + bottom + '"/></clipPath></defs>';
      svg += cells(it.states.ref) + '<g clip-path="url(#wipe)"><rect x="' + MAP.left + '" y="' + MAP.top + '" width="' + span + '" height="' +
             (bottom - MAP.top) + '" fill="#fff"/>' + cells(it.states[m.key]) + "</g>";
      svg += '<text x="' + (MAP.left - 12) + '" y="' + (MAP.top - 14) + '" text-anchor="end">Limit</text>';
      d.limits.forEach(function (t, r) {
        svg += '<text x="' + (MAP.left - 12) + '" y="' + (MAP.top + r * MAP.row + MAP.row / 2 + 3) + '" text-anchor="end">' + t + "</text>";
      });
      for (var c = 1; c <= n; c++) {
        if (c === 1 || c % step === 0) {
          svg += '<text x="' + (MAP.left + (c - 0.5) * span / n).toFixed(1) + '" y="' + (bottom + 16) + '" text-anchor="middle">' + c + "</text>";
        }
      }
      svg += '<text x="' + (MAP.left + span / 2) + '" y="' + (bottom + 38) + '" text-anchor="middle">Load scenario</text>';
      svg += '<g id="divider"><line y1="8" y2="' + bottom + '"/><circle cy="' + (MAP.top + (bottom - MAP.top) / 2) + '" r="12"/>' +
             '<path d="M-3 -4.5L-8 0L-3 4.5ZM3 -4.5L8 0L3 4.5Z" transform="translate(0 ' + (MAP.top + (bottom - MAP.top) / 2) + ')"/></g>';
      svg += '<text id="leftname" class="name" y="24" text-anchor="end">Reference</text>';
      svg += '<text id="rightname" class="name" y="24">' + m.name + ', <tspan font-style="italic">k</tspan> = ' + m.k + "</text>";
      map.setAttribute("viewBox", "0 0 " + MAP.width + " " + (bottom + MAP.foot));
      map.innerHTML = svg;
      place(playing ? 0 : split);
      building.src = it.image;
      building.alt = "Drawing of the structure";
      info.innerHTML = it.bays[0] + " by " + it.bays[1] + " bays, " + (it.uniform ? "" : "up to ") + it.stories + " stories,<br>" +
                       it.dof.toLocaleString("en-US") + " degrees of freedom";
      count.innerHTML = label(m) + ": <b>" + it.certified[m.key] + " of " + it.total + "</b> assessments certified";
      [].forEach.call(dtabs.children, function (b, i) { b.classList.toggle("active", i === set); });
      [].forEach.call(ftabs.children, function (b, i) { b.classList.toggle("active", i === method); });
      thumbs.innerHTML = "";
      d.items.forEach(function (x, i) {
        var b = document.createElement("button");
        b.className = i === item ? "active" : "";
        b.innerHTML = '<img src="' + x.image + '" alt="Structure ' + (i + 1) + '">';
        b.onclick = function () { item = i; draw(); };
        thumbs.appendChild(b);
      });
    }

    function place(f) {
      var x = MAP.left + f * span, rect = map.querySelector("#wiperect");
      var left = map.querySelector("#leftname"), right = map.querySelector("#rightname");
      rect.setAttribute("x", x);
      rect.setAttribute("width", Math.max(0, MAP.width - x));
      map.querySelector("#divider").setAttribute("transform", "translate(" + x + " 0)");
      map.querySelector("#divider").style.display = playing ? "none" : "";
      left.setAttribute("x", x - 12);
      right.setAttribute("x", x + (playing ? 0 : 12));
      left.style.display = f * span > 40 ? "" : "none";
      right.style.display = (1 - f) * span > 124 ? "" : "none";
    }

    function drag(e) {
      var r = map.getBoundingClientRect();
      split = Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width * MAP.width - MAP.left) / span));
      place(split);
    }
    window.addEventListener("resize", draw);
    var down = false;
    map.addEventListener("pointerdown", function (e) { if (playing) return; down = true; map.setPointerCapture(e.pointerId); drag(e); e.preventDefault(); });
    map.addEventListener("pointermove", function (e) { if (down) drag(e); });
    map.addEventListener("pointerup", function () { down = false; });
    map.addEventListener("pointercancel", function () { down = false; });
    map.addEventListener("keydown", function (e) {
      if (playing || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      split = Math.max(0, Math.min(1, split + (e.key === "ArrowLeft" ? -0.05 : 0.05)));
      place(split);
      e.preventDefault();
    });
    draw();
  }

  document.addEventListener("DOMContentLoaded", function () {
    reveal(); nav(); tables();
    fetch("assets/samples/manifest.json?v=2")
      .then(function (r) { return r.json(); })
      .then(viewer)
      .catch(function () {
        var r = document.getElementById("viewer");
        if (r) r.innerHTML = '<p class="note">The viewer requires a web server. ' +
          'The figures above show the results on all test structures.</p>';
      });
  });
})();

/* A map of the data centers in the open national dataset. Point at a dot for its name, choose a state to move in. No outside map service is called. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", FULL = [0, 0, 975, 610];
  function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function html(tag, cls, parent, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function map(target, data, opts) {
    opts = opts || {}; target.textContent = ""; target.classList.add("bq", "bq-map");
    var top = html("div", "bq-top", target), title = html("span", "bq-place", top), acts = html("div", "bq-acts", top), back = html("button", "", acts, "Show the whole country"); back.type = "button"; back.hidden = true;
    var plot = html("div", "bq-plot", target), tip = html("div", "bq-tip", plot), svg = el("svg", { viewBox: FULL.join(" "), role: "group", "aria-label": "Map of U.S. data centers" }, plot); tip.hidden = true;
    var land = el("g", {}, svg), dots = el("g", { "class": "bq-dots" }, svg), ring = el("circle", { "class": "bq-ring", r: 0 }, svg), counts = {}, box = FULL.slice(), state = null, picked = null, frame = null, shapes = {};
    data.points.forEach(function (p) { counts[p[5]] = (counts[p[5]] || 0) + 1; });
    data.states.forEach(function (s) { var n = counts[s.id] || 0, p = el("path", { d: s.d, "class": "bq-state", tabindex: n ? "0" : "-1", role: n ? "button" : "img", "aria-label": s.name + ", " + n + (n === 1 ? " record" : " records") }, land); shapes[s.id] = p; if (!n) { p.style.cursor = "default"; return; } p.onclick = function () { choose(state === s.id ? null : s.id, true); }; p.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(state === s.id ? null : s.id, true); } }; });
    var nodes = data.points.map(function (p) { return el("circle", { cx: p[0], cy: p[1] }, dots); });
    function scale() { return box[2] / Math.max(1, plot.clientWidth); }
    function size() { var k = scale(), r = (state ? 4.2 : plot.clientWidth < 600 ? 1.9 : 2.7) * k; nodes.forEach(function (c) { c.setAttribute("r", r); }); land.style.strokeWidth = k; }
    function move(to) { if (frame) cancelAnimationFrame(frame); var from = box.slice(), t0 = null, calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches; tip.hidden = true; ring.setAttribute("r", 0);
      (function step(t) { if (t0 === null) t0 = t || 0; var q = calm ? 1 : Math.min(1, ((t || 0) - t0) / 420), e = 1 - Math.pow(1 - q, 3); box = from.map(function (v, i) { return v + (to[i] - v) * e; }); svg.setAttribute("viewBox", box.map(function (v) { return v.toFixed(2); }).join(" ")); size(); if (q < 1) frame = requestAnimationFrame(step); })(performance.now()); }
    function choose(id, tell) { state = shapes[id] ? id : null; Object.keys(shapes).forEach(function (k) { shapes[k].classList.toggle("on", k === state); shapes[k].classList.toggle("off", !!state && k !== state); }); back.hidden = !state; ["AK", "HI"].forEach(function (k) { if (shapes[k]) shapes[k].style.display = state && k !== state ? "none" : ""; });
      nodes.forEach(function (c, i) { c.classList.toggle("off", !!state && data.points[i][5] !== state); var far = data.points[i][5]; c.style.display = state && far !== state && (far === "AK" || far === "HI" || state === "AK" || state === "HI") ? "none" : ""; }); var s = data.states.find(function (x) { return x.id === state; }), n = state ? counts[state] || 0 : data.points.length;
      title.textContent = (s ? s.name + ", " : "") + n.toLocaleString("en-US") + (n === 1 ? " record" : " records");
      if (s) { var w = s.b[2] - s.b[0], h = s.b[3] - s.b[1], pad = Math.max(w, h) * 0.08 + 3, bw = Math.max(w + 2 * pad, (h + 2 * pad) * 975 / 610), bh = bw * 610 / 975; move([(s.b[0] + s.b[2] - bw) / 2, (s.b[1] + s.b[3] - bh) / 2, bw, bh]); } else move(FULL.slice());
      if (tell && opts.onState) opts.onState(state); }
    back.onclick = function () { choose(null, true); };
    function find(e, reach) { var r = svg.getBoundingClientRect(), k = box[2] / r.width, x = box[0] + (e.clientX - r.left) * k, y = box[1] + (e.clientY - r.top) * k, best = null, d = Math.pow(reach * k, 2); data.points.forEach(function (p, i) { if (state && p[5] !== state) return; var q = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y); if (q < d) { d = q; best = i; } }); return best; }
    function show(i) { var p = data.points[i], k = scale(), px = (p[0] - box[0]) / k, py = (p[1] - box[1]) / k; picked = i; ring.setAttribute("cx", p[0]); ring.setAttribute("cy", p[1]); ring.setAttribute("r", 7 * k); ring.style.strokeWidth = 2 * k; tip.textContent = ""; tip.hidden = false;
      html("b", "", tip, p[2] || "Unnamed record"); html("div", "", tip, p[3] || "Operator not given"); html("div", "bq-when", tip, p[4] + ", " + p[5]); html("div", "bq-when", tip, !state ? "Select the state to move in" : opts.onPick ? "Select to open the record" : ""); var W = plot.clientWidth, w = tip.offsetWidth, h = tip.offsetHeight, x = px + 14; if (x + w > W) x = px - w - 14; tip.style.left = Math.max(0, x) + "px"; tip.style.top = Math.max(0, Math.min(plot.clientHeight - h, py - h / 2)) + "px"; }
    /* Between the dots, a state answers with its own name and count. */
    function area(e) { var t = e.target, id = null; Object.keys(shapes).forEach(function (k) { if (shapes[k] === t) id = k; }); if (!id || (state && id !== state)) return hide(); var n = counts[id] || 0, r = plot.getBoundingClientRect(), s = data.states.find(function (x) { return x.id === id; });
      picked = null; ring.setAttribute("r", 0); tip.textContent = ""; tip.hidden = false; html("b", "", tip, s.name); html("div", "", tip, n ? n.toLocaleString("en-US") + (n === 1 ? " record" : " records") : "No records"); if (n && !state) html("div", "bq-when", tip, "Select the state to move in"); else if (n) html("div", "bq-when", tip, "Point at a dot for its name");
      var w = tip.offsetWidth, h = tip.offsetHeight, x = e.clientX - r.left + 16; if (x + w > plot.clientWidth) x = Math.max(0, x - w - 32); tip.style.left = x + "px"; tip.style.top = Math.max(0, Math.min(plot.clientHeight - h, e.clientY - r.top - h / 2)) + "px"; }
    function hide() { picked = null; tip.hidden = true; ring.setAttribute("r", 0); }
    svg.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var i = find(e, 10); if (i === null) area(e); else if (i !== picked) show(i); svg.style.cursor = i !== null ? "pointer" : ""; });
    svg.addEventListener("pointerleave", hide);
    svg.addEventListener("click", function (e) { var i = find(e, e.pointerType === "touch" ? 16 : 10); if (i === null || !state) return; e.stopPropagation(); show(i); if (opts.onPick) opts.onPick(data.points[i][6]); }, true);
    new ResizeObserver(size).observe(plot); choose(opts.state || null); return { state: choose };
  }
  window.BQmap = map;
})();

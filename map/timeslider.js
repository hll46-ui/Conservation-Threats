/*
  timeslider.js: adds a collapsible time slider (bottom of the map) to any Leaflet map made with GeoJSON data.

  Usage: put this file in the same folder as index.html and add
        <script src="timeslider.js"></script>
  directly UNDER the Leaflet script and ABOVE your own script.

  Give each feature a Date (a year like 1880 or 1880s). Optional: an End year.
  Features with no Date stay on the map all the time.
*/
(function () {
  if (!window.L || !L.Map || !L.Map.addInitHook) { return; }
  if (window.__timesliderLoaded) { return; }
  window.__timesliderLoaded = true;

  function yearOf(v) {
    var m = String(v === null || v === undefined ? "" : v).match(/(1[6-9]\d\d|20\d\d)/);
    return m ? parseInt(m[1], 10) : null;
  }

  L.Map.addInitHook(function () {
    var map = this, items = [], timer = null, ui = null, isOpen = false;

    map.on("layeradd", function (e) {
      var layer = e.layer, f = layer && layer.feature;
      if (!f || !f.properties || layer._tsSeen) { return; }
      var pr = f.properties, start = yearOf(pr.Date !== undefined && pr.Date !== null && pr.Date !== "" ? pr.Date : pr.year), end = yearOf(pr.End);
      if (!start && !end) { return; }
      layer._tsSeen = true;
      items.push({ layer: layer, start: start, end: end });
      clearTimeout(timer);
      timer = setTimeout(build, 300);
    });

    function setOpen(open) {
      isOpen = open;
      ui.style.transform = open ? "translate(-50%,0)" : "translate(-50%,100%)";
      ui.querySelector("#ts-tab").textContent = open ? "\u25BC Timeline" : "\u25B2 Timeline";
    }

    function build() {
      var years = [];
      items.forEach(function (it) { if (it.start) { years.push(it.start); } if (it.end) { years.push(it.end); } });
      if (!years.length) { return; }
      var min = Math.min.apply(null, years), max = Math.max.apply(null, years);

      if (!ui) {
        ui = document.createElement("div");
        ui.style.cssText =
          "position:absolute;left:50%;bottom:0;transform:translate(-50%,100%);transition:transform 0.3s ease;z-index:1000;" +
          "background:rgba(16,22,40,0.94);color:#cdd8f0;padding:14px 18px 14px;border:1px solid rgba(120,160,255,0.25);border-bottom:none;" +
          "border-radius:12px 12px 0 0;box-shadow:0 -4px 30px rgba(0,0,0,0.6);width:min(520px,calc(100% - 40px));box-sizing:border-box;" +
          "font-family:'Helvetica Neue',system-ui,sans-serif;font-size:14px;";
        ui.innerHTML =
          '<button id="ts-tab" type="button" style="position:absolute;top:-30px;left:50%;transform:translateX(-50%);' +
          'background:rgba(16,22,40,0.94);color:#cdd8f0;border:1px solid rgba(120,160,255,0.25);border-bottom:none;' +
          'border-radius:10px 10px 0 0;padding:6px 16px;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit;">\u25B2 Timeline</button>' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '<input type="range" id="ts-range" aria-label="Year" style="flex:1;accent-color:#7aa0ff;cursor:pointer;">' +
          '<span id="ts-year" style="font-weight:700;font-size:17px;min-width:3.2em;text-align:right;color:#fff;">All</span></div>' +
          '<label style="display:block;margin-top:6px;cursor:pointer;"><input type="checkbox" id="ts-all" checked> Show everything (move the slider to see a single year)</label>' +
          '<div style="display:flex;justify-content:space-between;font-size:12px;color:#90a2c8;margin-top:2px;"><span id="ts-min"></span><span id="ts-max"></span></div>';
        map.getContainer().appendChild(ui);
        if (L.DomEvent) { L.DomEvent.disableClickPropagation(ui); }
        ui.querySelector("#ts-tab").addEventListener("click", function () { setOpen(!isOpen); });
        ui.querySelector("#ts-range").addEventListener("input", function () {
          ui.querySelector("#ts-all").checked = false; apply();
        });
        ui.querySelector("#ts-all").addEventListener("change", apply);
      }
      var range = ui.querySelector("#ts-range");
      range.min = min; range.max = max; range.step = 1;
      if (!range.value || +range.value < min || +range.value > max) { range.value = max; }
      ui.querySelector("#ts-min").textContent = min;
      ui.querySelector("#ts-max").textContent = max;
      apply();
    }

    function apply() {
      var showAll = ui.querySelector("#ts-all").checked, y = parseInt(ui.querySelector("#ts-range").value, 10);
      ui.querySelector("#ts-year").textContent = showAll ? "All" : y;
      items.forEach(function (it) {
        var visible = showAll || ((!it.start || it.start <= y) && (!it.end || y <= it.end));
        if (visible && !map.hasLayer(it.layer)) { map.addLayer(it.layer); }
        if (!visible && map.hasLayer(it.layer)) { map.removeLayer(it.layer); }
      });
    }
  });
})();

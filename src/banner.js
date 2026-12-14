(function () {
  var CFG = __CONFIG__;

  try {
    if (window.__xdXmas) return;
    window.__xdXmas = true;

    var q = new URLSearchParams(location.search);
    var preview = q.get("xmas") === "preview";
    var sim = Date.parse(q.get("xmas-date") || "");
    var skew = isNaN(sim) ? 0 : sim - Date.now();
    var start = Date.parse(CFG.showFrom);
    var end = Date.parse(CFG.hideFrom);
    var now = function () { return Date.now() + skew; };

    var init = function () {
      try {
        if (!preview && !(now() >= start && now() < end)) return;

        var bar = document.createElement("div");
        bar.className = "xd-xmas-bar";
        bar.setAttribute("role", "region");
        bar.setAttribute("aria-label", "Christmas opening hours");
        bar.textContent = CFG.message;
        bar.style.cssText =
          "box-sizing:border-box;width:100%;position:relative;z-index:999;" +
          "padding:10px 16px;text-align:center;font-family:inherit;" +
          "font-size:14px;line-height:1.45;font-weight:500;" +
          "background:" + CFG.bg + ";color:" + CFG.color + ";";
        document.body.insertBefore(bar, document.body.firstChild);

        // navSelector may match several parts of a header (e.g. a top bar and a
        // main header positioned separately). With no selector, use the first
        // .w-nav or header only.
        var navs = CFG.navSelector
          ? Array.prototype.slice.call(document.querySelectorAll(CFG.navSelector))
          : [document.querySelector(".w-nav, header")].filter(Boolean);
        // Read each part's starting top with the bar hidden: a header with
        // top:auto reports its static position, which the bar has pushed down.
        bar.style.display = "none";
        var items = navs.map(function (el) {
          return { el: el, oldTop: el.style.top, baseTop: parseFloat(getComputedStyle(el).top) || 0 };
        });
        bar.style.display = "";

        // Fixed nav parts sit under whatever part of the banner is still on screen
        var placeFixed = function () {
          var visible = Math.max(0, bar.getBoundingClientRect().bottom);
          items.forEach(function (it) {
            if (getComputedStyle(it.el).position === "fixed") {
              var top = it.baseTop + visible;
              it.el.style.top = top + "px";
              // A theme rule with top:...!important beats a plain inline top
              // (e.g. a WordPress mobile menu button); only then override it.
              if (Math.abs((parseFloat(getComputedStyle(it.el).top) || 0) - top) > 0.5) {
                it.el.style.setProperty("top", top + "px", "important");
              }
            }
          });
        };

        // Absolute nav parts move down by the banner height, less however far
        // the banner already pushed them (e.g. when their container moved).
        // Position is re-read each time because sites switch it per breakpoint.
        var place = function () {
          var abs = [];
          items.forEach(function (it) {
            var pos = getComputedStyle(it.el).position;
            if (pos === "absolute") abs.push(it);
            else if (pos !== "fixed") it.el.style.top = it.oldTop;
          });
          placeFixed();
          if (!abs.length) return;
          var barH = bar.getBoundingClientRect().height;
          abs.forEach(function (it) { it.el.style.top = it.baseTop + "px"; });
          var withBar = abs.map(function (it) { return it.el.getBoundingClientRect().top; });
          bar.style.display = "none";
          var without = abs.map(function (it) { return it.el.getBoundingClientRect().top; });
          bar.style.display = "";
          abs.forEach(function (it, i) {
            var moved = withBar[i] - without[i];
            it.el.style.top = it.baseTop + Math.max(0, barH - moved) + "px";
          });
        };

        place();
        window.addEventListener("scroll", placeFixed, { passive: true });
        window.addEventListener("resize", place);
        window.addEventListener("load", place);
        var ro = window.ResizeObserver ? new ResizeObserver(place) : null;
        if (ro) ro.observe(bar);

        // Remove itself if the page is still open at the take-down time
        var left = end - now();
        if (!preview && left < 2147483647) {
          setTimeout(function () {
            window.removeEventListener("scroll", placeFixed);
            window.removeEventListener("resize", place);
            window.removeEventListener("load", place);
            if (ro) ro.disconnect();
            bar.remove();
            items.forEach(function (it) { it.el.style.top = it.oldTop; });
          }, left);
        }
      } catch (e) {}
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  } catch (e) {}
})();

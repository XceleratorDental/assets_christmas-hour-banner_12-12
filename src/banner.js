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
        var items = navs.map(function (el) {
          var cs = getComputedStyle(el);
          return { el: el, mode: cs.position, oldTop: el.style.top, baseTop: parseFloat(cs.top) || 0 };
        });
        var shown = function (el) { return el.getClientRects().length > 0; };
        var absShift = 0;

        // Keep fixed or absolute nav parts sitting underneath the banner.
        // Absolute parts move together by one amount so their spacing is kept.
        var place = function () {
          var visible = Math.max(0, bar.getBoundingClientRect().bottom);
          var minTop = Infinity;
          items.forEach(function (it) {
            if (it.mode === "fixed") {
              it.el.style.top = it.baseTop + visible + "px";
            } else if (it.mode === "absolute" && shown(it.el)) {
              minTop = Math.min(minTop, it.el.getBoundingClientRect().top);
            }
          });
          if (minTop === Infinity) return;
          absShift = Math.max(0, absShift + bar.getBoundingClientRect().bottom - minTop);
          items.forEach(function (it) {
            if (it.mode === "absolute") it.el.style.top = it.baseTop + absShift + "px";
          });
        };

        place();
        window.addEventListener("scroll", place, { passive: true });
        window.addEventListener("resize", place);
        window.addEventListener("load", place);
        if (window.ResizeObserver) new ResizeObserver(place).observe(bar);

        // Remove itself if the page is still open at the take-down time
        var left = end - now();
        if (!preview && left < 2147483647) {
          setTimeout(function () {
            window.removeEventListener("scroll", place);
            window.removeEventListener("resize", place);
            window.removeEventListener("load", place);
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

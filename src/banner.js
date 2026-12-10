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

        var nav = document.querySelector(CFG.navSelector || ".w-nav, header");
        var mode = nav ? getComputedStyle(nav).position : "";
        var oldTop = nav ? nav.style.top : "";
        var baseTop = nav ? parseFloat(getComputedStyle(nav).top) || 0 : 0;
        var absShift = 0;

        // Keep a fixed or absolute nav sitting underneath the banner
        var place = function () {
          if (!nav) return;
          if (mode === "fixed") {
            var visible = Math.max(0, bar.getBoundingClientRect().bottom);
            nav.style.top = baseTop + visible + "px";
          } else if (mode === "absolute") {
            var gap = bar.getBoundingClientRect().bottom - nav.getBoundingClientRect().top;
            absShift = Math.max(0, absShift + gap);
            nav.style.top = baseTop + absShift + "px";
          }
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
            if (nav) nav.style.top = oldTop;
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

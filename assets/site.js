// BigMack site behaviour. No server: the form opens WhatsApp or the visitor's email app.
(function () {
  "use strict";
  var PHONE = "14033070771";
  var EMAIL = "bigmacktv@outlook.com";
  // Opening hours in Alberta time, as minutes from midnight. Index 0 is Sunday.
  var HOURS = [[480, 1440], [480, 1440], [480, 1440], [480, 1440], [480, 1440], [480, 1440], [540, 1020]];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- Toast -------------------------------------------------------------
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  // ---- Menu and header ---------------------------------------------------
  var menuBtn = $(".menu-btn"), menu = $("#menu"), nav = $(".nav");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });
  }
  function onScroll() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the menu link for the section in view.
  var navLinks = $$('.links a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    navLinks.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) io.observe(s); });
  }

  // ---- Open or closed, in Alberta time -----------------------------------
  function albertaNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday.slice(0, 3));
      if (day < 0) return null;
      return { day: day, mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { return null; }
  }
  function clock(m) {
    if (m === 1440 || m === 0) return "midnight";
    if (m === 720) return "noon";
    var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "p.m." : "a.m.";
    h = h % 12 || 12;
    return h + ":" + (mm < 10 ? "0" : "") + mm + " " + ap;
  }
  function statusText(now) {
    var today = HOURS[now.day];
    if (now.mins >= today[0] && now.mins < today[1]) return { open: true, text: "Open now until " + clock(today[1]) };
    if (now.mins < today[0]) return { open: false, text: "Closed now. Opens today at " + clock(today[0]) };
    var next = HOURS[(now.day + 1) % 7];
    return { open: false, text: "Closed now. Opens tomorrow at " + clock(next[0]) };
  }
  function paintStatus() {
    var now = albertaNow();
    if (!now) return;
    var s = statusText(now);
    [["#status", "#status-text"], ["#status-line", "#status-line-text"]].forEach(function (pair) {
      var box = $(pair[0]), label = $(pair[1]);
      if (!box || !label) return;
      label.textContent = s.text;
      box.classList.toggle("is-open", s.open);
      box.hidden = false;
    });
    $$(".hours tr").forEach(function (tr) { tr.classList.toggle("today", tr.getAttribute("data-day") === String(now.day)); });
  }
  window.__bigmackStatus = statusText; // exposed for testing
  paintStatus();
  setInterval(paintStatus, 60000);

  // ---- "What is wrong?" and "Ask about this" -----------------------------
  var form = $("#contact-form"), fService = $("#f-service"), fMsg = $("#f-msg"), fErr = $("#f-err");
  function ask(service, starter) {
    if (!form) return;
    if (fService && service) {
      $$("option", fService).forEach(function (o) { if (o.textContent === service) fService.value = o.value; });
    }
    if (fMsg && starter && !fMsg.value) fMsg.value = starter;
    $("#contact").scrollIntoView();
    setTimeout(function () { (fMsg || form).focus({ preventScroll: true }); }, 450);
  }
  $$("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      var card = document.getElementById(b.getAttribute("data-go"));
      if (!card) return;
      card.scrollIntoView({ block: "center" });
      card.classList.add("flash");
      setTimeout(function () { card.classList.remove("flash"); }, 1800);
    });
  });
  $$("[data-ask]").forEach(function (b) {
    b.addEventListener("click", function () { ask(b.getAttribute("data-ask"), b.getAttribute("data-msg")); });
  });

  // ---- Contact form ------------------------------------------------------
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function compose() {
    if (!val("f-msg")) {
      if (fErr) fErr.hidden = false;
      if (fMsg) fMsg.focus();
      return null;
    }
    if (fErr) fErr.hidden = true;
    var lines = ["Hello, I found you through your website."];
    if (val("f-name")) lines.push("Name: " + val("f-name"));
    if (val("f-reach")) lines.push("Contact: " + val("f-reach"));
    lines.push("Service: " + val("f-service"));
    lines.push("Request: " + val("f-msg"));
    return lines.join("\n");
  }
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = compose();
      if (text) window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
    var byEmail = $("#f-email");
    if (byEmail) byEmail.addEventListener("click", function () {
      var text = compose();
      if (text) window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Website request: " + val("f-service")) + "&body=" + encodeURIComponent(text);
    });
  }

  // ---- Copy and share ----------------------------------------------------
  function copy(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(done); }, function () { toast(text); });
    } else { toast(text); }
  }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var what = b.getAttribute("data-copy");
      if (what === "page") copy(location.href.split("#")[0], "Link copied");
      else copy(what, "Phone number copied");
    });
  });
  var page = encodeURIComponent(location.href.split("#")[0]);
  var title = encodeURIComponent("BigMack Computer & IT Support");
  var shares = {
    facebook: "https://www.facebook.com/sharer/sharer.php?u=" + page,
    x: "https://twitter.com/intent/tweet?text=" + title + "&url=" + page,
    email: "mailto:?subject=" + title + "&body=" + page
  };
  $$("[data-share]").forEach(function (a) { a.href = shares[a.getAttribute("data-share")] || "#"; });

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();

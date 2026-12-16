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
  // Highlight the section directly below the header. The introduction and
  // About section have no matching navigation link.
  var navLinks = $$('.links a[href^="#"]');
  var sections = navLinks.map(function (a) { return $(a.hash); });
  function highlightSection() {
    var marker = nav.offsetHeight + 32;
    var active = sections.findIndex(function (section) {
      var rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    navLinks.forEach(function (link, index) {
      link.classList.toggle("on", index === active);
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", highlightSection, { passive: true });
  window.addEventListener("resize", highlightSection);
  highlightSection();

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
    if (now.mins >= today[0] && now.mins < today[1]) return { open: true, text: "Open until " + clock(today[1]) };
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

  // Select the requested service without losing a message in progress.
  var form = $("#contact-form"), fService = $("#f-service"), fMsg = $("#f-msg"), fErr = $("#f-err");
  $$("[data-ask]").forEach(function (button) {
    button.addEventListener("click", function () {
      fService.value = button.dataset.ask;
      fMsg.focus({ preventScroll: true });
      form.scrollIntoView({block: "center"});
    });
  });
  fMsg.addEventListener("input", function () { fErr.hidden = true; });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      menu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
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
    var lines = ["Hi BigMack,", ""];
    var topics = {"Computer repairs": "a computer repair", "Virus removal": "virus removal", "IT support": "IT support", "BigMack TV (IPTV)": "BigMack TV"};
    if (topics[val("f-service")]) lines.push("I have a question about " + topics[val("f-service")] + ".", "");
    lines.push(val("f-msg"), "");
    if (val("f-name")) lines.push(val("f-name"));
    if (val("f-reach")) lines.push("You can reach me at " + val("f-reach"));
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
  if (location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    $(".share").hidden = true;
  }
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

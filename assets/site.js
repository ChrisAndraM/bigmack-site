// BigMack site behaviour and direct enquiries.
(function () {
  "use strict";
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
      if (busy) return;
      clearFeedback();
      fService.value = button.dataset.ask;
      fMsg.focus({ preventScroll: true });
      form.scrollIntoView({block: "center"});
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      menu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  });

  // ---- Direct contact via FormSubmit -------------------------------------
  var reach = $("#f-reach"), reachError = $("#reach-error");
  var send = $("#f-send"), sendLabel = $("span", send), notice = $("#form-status");
  var busy = false;

  function showNotice(state, text) {
    notice.dataset.state = state;
    notice.textContent = text;
  }

  function fieldError(field, error, invalid) {
    error.hidden = !invalid;
    if (invalid) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function clearFeedback() {
    if (!busy) showNotice("", "");
  }

  form.addEventListener("input", function (event) {
    if (event.target === reach) fieldError(reach, reachError, false);
    if (event.target === fMsg) fieldError(fMsg, fErr, false);
    clearFeedback();
  });

  function replyType(value) {
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)) return "email";
    var digits = value.replace(/\D/g, "");
    if (/^\+?[\d(). \-]+$/.test(value) && digits.length >= 10 && digits.length <= 15) return "phone";
    return "";
  }

  function pending(active) {
    busy = active;
    form.setAttribute("aria-busy", String(active));
    [$("#f-name"), reach, fService, fMsg, send].forEach(function (field) { field.disabled = active; });
    sendLabel.textContent = active ? "Sending…" : "Send message";
  }

  async function submitEnquiry(event) {
    event.preventDefault();
    if (busy) return;
    clearFeedback();
    var contact = reach.value.trim(), kind = replyType(contact);
    var message = fMsg.value.trim();
    fieldError(reach, reachError, !kind);
    fieldError(fMsg, fErr, !message);
    if (!kind || !message) {
      (!kind ? reach : fMsg).focus();
      return;
    }
    if (location.protocol === "file:") {
      showNotice("error", "This saved preview cannot send messages. Please use the website, email, or WhatsApp.");
      notice.focus();
      return;
    }
    var data = new FormData(form);
    if (data.get("_honey")) return;
    data.delete("contact");
    data.set(kind, contact);
    data.set("message", message);
    data.set("name", data.get("name").trim());
    data.set("_subject", "BigMack website enquiry: " + fService.value);
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 20000);
    pending(true);
    try {
      var response = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST", body: data, headers: { Accept: "application/json" },
        signal: controller.signal, credentials: "omit", referrerPolicy: "origin"
      });
      var result = await response.json();
      if (/activat|confirm your email|verify your email/i.test(result.message || "")) {
        showNotice("error", "This form is waiting for email verification. Please contact me by phone, WhatsApp, or email for now.");
      } else if (response.ok && (result.success === true || result.success === "true")) {
        form.reset();
        showNotice("accepted", "Thanks for getting in touch. Your message has been submitted. I will reply using the contact details you provided.");
      } else {
        throw new Error("Submission not confirmed");
      }
    } catch (error) {
      showNotice("error", "I could not confirm that your message went through. Your draft is still here. Please call (403) 307-0771 or use WhatsApp or email.");
    } finally {
      clearTimeout(timeout);
      pending(false);
      notice.focus();
    }
  }
  if (window.fetch && window.FormData && window.AbortController) {
    form.addEventListener("submit", submitEnquiry);
    form.noValidate = true;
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

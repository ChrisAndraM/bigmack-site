// The contact form has no server. It opens WhatsApp with the message filled in.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (id) { return (document.getElementById(id).value || "").trim(); };
    var lines = ["Hello, I found you through your website."];
    if (v("a-name")) lines.push("Name: " + v("a-name"));
    if (v("a-reach")) lines.push("Contact: " + v("a-reach"));
    if (v("a-msg")) lines.push("Request: " + v("a-msg"));
    window.open("https://wa.me/14033070771?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });
})();

// Email sign-up forms. Without JavaScript they post straight to the newsletter provider (Kit).
// With JavaScript the page sends the address itself and says "Check your inbox to confirm."
// We never say someone is subscribed: they only are once they click the link in the confirmation email.
(function () {
  document.querySelectorAll("form.signup").forEach(function (form) {
    var status = form.querySelector(".msg");
    var button = form.querySelector(".go");
    var email = form.querySelector('input[type="email"]');
    form.addEventListener("submit", function (e) {
      if (!window.fetch) return;                       // old browser: let the plain form post
      if (!form.checkValidity()) return;               // let the browser show its own message
      e.preventDefault();
      status.textContent = "Sending...";
      button.disabled = true;
      var body = new URLSearchParams();
      body.set("email_address", email.value.trim());
      // no-cors: Kit does not send CORS headers, so we cannot read the reply. A network failure still lands in catch.
      fetch(form.action, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          status.textContent = "Check your inbox to confirm.";
          form.querySelectorAll("input").forEach(function (i) { if (i.type === "email") i.value = ""; });
          button.disabled = false;
        })
        .catch(function () {
          status.textContent = "That didn't go through. Check your connection and try again, or email hello@nooklight.net.";
          button.disabled = false;
        });
    });
  });
  // Copy the fallback address (a mailto link alone does nothing on computers without a mail app).
  var copy = document.querySelector("[data-copy-mail]");
  if (copy) copy.addEventListener("click", function () {
    var out = document.querySelector(".alt-mail .copied");
    var fallback = function () { out.textContent = "Select hello@nooklight.net above and copy it."; };
    if (navigator.clipboard) navigator.clipboard.writeText("hello@nooklight.net").then(function () { out.textContent = "Copied hello@nooklight.net"; }, fallback);
    else fallback();
  });
  // "Email me updates" scrolls to the sign-up section; move keyboard focus to the email field too.
  var jump = document.querySelector('a.notify[href="#updates"]');
  if (jump) jump.addEventListener("click", function () {
    setTimeout(function () { var f = document.querySelector("#updates input[type=email]"); if (f) f.focus({ preventScroll: true }); }, 0);
  });
})();

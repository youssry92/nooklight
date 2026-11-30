// Store buttons: phones see only their own store, computers see both.
// A button without an href is shown as "coming soon"; add the store link to the HTML when the game is live.
(function () {
  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var device = android ? "android" : ios ? "ios" : "desktop";
  document.querySelectorAll(".stores").forEach(function (s) { s.dataset.device = device; });
  document.querySelectorAll(".store.soon").forEach(function (b) { b.setAttribute("aria-disabled", "true"); b.addEventListener("click", function (e) { e.preventDefault(); }); });

  // Screenshot gallery: open a bigger view.
  var box = document.querySelector("dialog.lightbox");
  if (!box) return;
  var img = box.querySelector("img");
  document.querySelectorAll(".strip button").forEach(function (b) {
    b.addEventListener("click", function () {
      var src = b.querySelector("img");
      img.src = src.src; img.alt = src.alt;
      box.showModal();
    });
  });
  box.querySelector("button").addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
})();

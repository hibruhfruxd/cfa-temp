/* Calforads embed — drop-in script for customer websites.
   Usage: <script src="https://calforads.com/embed/embed.js" data-form="agency-discovery" async></script>
   Optional: data-mode="inline|popup|floating" (defaults to the workspace setting) */
(function () {
  "use strict";

  var currentScript = document.currentScript || (function () {
    var scripts = document.getElementsByTagName("script");
    return scripts[scripts.length - 1];
  })();

  var form = currentScript.getAttribute("data-form");
  if (!form) {
    console.error("[calforads] Missing data-form on the embed script tag.");
    return;
  }

  var apiOrigin;
  try {
    apiOrigin = new URL(currentScript.src).origin;
  } catch (e) {
    console.error("[calforads] Could not resolve the API origin.");
    return;
  }

  var configUrl = apiOrigin + "/api/v1/public/embed/config?form=" + encodeURIComponent(form);

  function detectPixel() {
    var found = false;
    var pixelId = null;
    if (window.fbq || document.querySelector('script[src*="fbevents.js"], script[src*="connect.facebook.net"]')) {
      found = true;
    }
    var inlineScripts = document.querySelectorAll("script:not([src])");
    for (var i = 0; i < inlineScripts.length; i++) {
      var match = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{6,})['"]/.exec(inlineScripts[i].textContent || "");
      if (match) {
        pixelId = match[1];
        found = true;
        break;
      }
    }
    return { found: found, id: pixelId };
  }

  function fbpReadable() {
    return /(?:^|;\s*)_fbp=/.test(document.cookie || "");
  }

  function ping(scriptVersion) {
    var pixel = detectPixel();
    try {
      fetch(apiOrigin + "/api/v1/public/embed/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: form,
          page_url: window.location.href,
          script_version: scriptVersion || "1",
          pixel_found: pixel.found,
          pixel_id_detected: pixel.id,
          fbp_readable: fbpReadable(),
        }),
        keepalive: true,
      }).catch(function () { /* telemetry must never break the host page */ });
    } catch (e) {
      /* no-op */
    }
  }

  function readCookie(name) {
    var match = (document.cookie || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function buildFrame(title) {
    var query = new URLSearchParams();
    query.set("host_page_url", window.location.href);
    var fbp = readCookie("_fbp");
    var fbc = readCookie("_fbc");
    if (fbp) query.set("_fbp", fbp);
    if (fbc) query.set("_fbc", fbc);
    query.set("_mode", currentScript.getAttribute("data-mode") || "");
    var iframe = document.createElement("iframe");
    iframe.src = apiOrigin + "/embed/f/" + encodeURIComponent(form) + "?" + query.toString();
    iframe.title = title || "Qualification form";
    iframe.style.cssText = "width:100%;border:0;border-radius:16px;min-height:520px;background:transparent;";
    iframe.setAttribute("loading", "lazy");
    return iframe;
  }

  function mountInline(config) {
    var host = currentScript.parentNode;
    var frame = buildFrame("Qualification form — " + form);
    host.insertBefore(frame, currentScript.nextSibling);
    ping(config.script_version || "1");
  }

  function mountPopup(config, floating) {
    var button = document.createElement("button");
    button.type = "button";
    button.textContent = config.button_text || "Book a call";
    button.setAttribute("aria-label", config.button_text || "Book a call");
    button.style.cssText = floating
      ? "position:fixed;bottom:20px;" + ((config.button_position || "bottom-right").indexOf("left") !== -1 ? "left:20px;" : "right:20px;") +
        "z-index:2147483000;background:#111;color:#fff;border:0;border-radius:9999px;padding:14px 22px;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(17,17,17,.25);cursor:pointer;"
      : "background:#111;color:#fff;border:0;border-radius:11px;padding:13px 20px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;";
    (floating ? document.body : currentScript.parentNode).appendChild(button);

    var overlay = null;
    function open() {
      if (overlay) return;
      overlay = document.createElement("div");
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(17,17,17,.5);display:flex;align-items:center;justify-content:center;padding:20px;";
      var panel = document.createElement("div");
      panel.style.cssText = "background:#fff;border-radius:20px;max-width:520px;width:100%;max-height:90vh;overflow:auto;position:relative;";
      var close = document.createElement("button");
      close.type = "button";
      close.textContent = "×";
      close.setAttribute("aria-label", "Close");
      close.style.cssText = "position:absolute;top:8px;right:12px;border:0;background:transparent;font-size:26px;cursor:pointer;color:#666;line-height:1;";
      close.addEventListener("click", function () { overlay.remove(); overlay = null; });
      panel.appendChild(close);
      panel.appendChild(buildFrame("Book a call"));
      overlay.appendChild(panel);
      overlay.addEventListener("click", function (event) {
        if (event.target === overlay) { overlay.remove(); overlay = null; }
      });
      document.body.appendChild(overlay);
    }
    button.addEventListener("click", open);
    ping(config.script_version || "1");
  }

  fetch(configUrl, { headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("config " + response.status);
      return response.json();
    })
    .then(function (config) {
      var mode = currentScript.getAttribute("data-mode") || config.mode || "inline";
      if (mode === "popup") mountPopup(config, false);
      else if (mode === "floating") mountPopup(config, true);
      else mountInline(config);
    })
    .catch(function (error) {
      console.error("[calforads] Embed failed to load:", error);
    });
})();

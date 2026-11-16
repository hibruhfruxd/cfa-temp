/* Calforads embeddable form runtime — runs inside /embed/f/<slug>.
   Fetches the embed config, asks the qualification questions, submits to the backend. */
(function () {
  "use strict";

  var root = document.getElementById("root");
  var slug = root && root.getAttribute("data-form");
  if (!root || !slug) return;

  var params = new URLSearchParams(window.location.search);
  var hostPageUrl = params.get("host_page_url") || null;
  var fbp = params.get("_fbp") || null;
  var fbc = params.get("_fbc") || null;
  var embedMode = params.get("_mode") || null;

  var questions = [
    { key: "q_budget", label: "What is your monthly budget?", options: ["Under Rs 10,000", "Rs 10,000 - 29,999", "Rs 30,000+"] },
    { key: "q_timeline", label: "How soon do you want to start?", options: ["Within 30 days", "In 1 to 3 months", "Just exploring"] },
    { key: "q_need", label: "Do you need this service?", options: ["Yes", "No"] },
  ];

  var answers = {};
  var step = 0;
  var sessionId = null;

  var html = "";
  html += '<h1>Let’s see if we’re a good fit.</h1>';
  html += '<p class="sub">Three quick questions.</p>';
  html += '<div class="bar"><div id="bar-fill"></div></div>';
  html += '<div id="q-host"></div>';
  html += '<button class="btn" id="continue-btn" type="button">Continue</button>';
  html += '<p class="muted" id="error-text" role="alert"></p>';
  root.innerHTML = html;

  var qHost = root.querySelector("#q-host");
  var barFill = root.querySelector("#bar-fill");
  var continueBtn = root.querySelector("#continue-btn");
  var errorText = root.querySelector("#error-text");

  function letters(i) { return String.fromCharCode(65 + i); }

  function renderQuestion() {
    var q = questions[step];
    var block = '<p style="font-weight:650;margin-bottom:10px">' + (step + 1) + " of " + questions.length + "</p>";
    block += '<h1 style="font-size:22px;margin-bottom:16px">' + q.label + "</h1>";
    q.options.forEach(function (option, i) {
      block += '<button type="button" class="opt" role="radio" aria-checked="false" data-value="' + option + '"><span style="opacity:.55;margin-right:10px;font-weight:700">' + letters(i) + "</span>" + option + "</button>";
    });
    qHost.innerHTML = block;
    barFill.style.width = Math.round(((step) / questions.length) * 100) + "%";
    continueBtn.textContent = step === questions.length - 1 ? "Submit" : "Continue";
    errorText.textContent = "";

    qHost.querySelectorAll(".opt").forEach(function (button) {
      button.addEventListener("click", function () {
        qHost.querySelectorAll(".opt").forEach(function (b) { b.setAttribute("aria-checked", "false"); });
        button.setAttribute("aria-checked", "true");
        answers[q.key] = button.getAttribute("data-value");
      });
    });
  }

  function trackingPayload() {
    return {
      host_page_url: hostPageUrl,
      fbp: fbp,
      fbc: fbc,
      embed_mode: embedMode,
      referrer: hostPageUrl,
      landing_url: hostPageUrl,
    };
  }

  function apiPost(path, body) {
    return fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(function (response) {
      if (!response.ok) throw new Error("request failed: " + response.status);
      return response.json();
    });
  }

  continueBtn.addEventListener("click", function () {
    var q = questions[step];
    if (!answers[q.key]) {
      errorText.textContent = "Pick an option to continue.";
      return;
    }
    if (step < questions.length - 1) {
      step += 1;
      renderQuestion();
      return;
    }

    continueBtn.disabled = true;
    continueBtn.textContent = "Submitting…";

    var start = sessionId
      ? Promise.resolve({ session_id: sessionId })
      : apiPost("/api/v1/public/sessions", Object.assign({ form: slug }, trackingPayload()));

    start
      .then(function (session) {
        sessionId = session.session_id;
        return apiPost("/api/v1/public/sessions/" + sessionId + "/submit", Object.assign({ answers: answers }, trackingPayload()));
      })
      .then(function (result) {
        barFill.style.width = "100%";
        if (result.next_step === "show_calendar") {
          root.innerHTML = '<h1>You qualified.</h1><p class="sub">Opening your booking page…</p>';
          try { window.top.location.href = "/f/" + encodeURIComponent(slug) + "/book"; } catch (e) {
            window.location.href = "/f/" + encodeURIComponent(slug) + "/book";
          }
        } else if (result.next_step === "show_review_message") {
          root.innerHTML = '<h1>Thanks — we’ll review your fit.</h1><p class="sub">We read every application personally. Expect an email within one business day.</p>';
        } else {
          root.innerHTML = '<h1>Thanks for your interest.</h1><p class="sub">This isn’t the right match at this stage. We’ve sent something useful to your inbox.</p>';
        }
      })
      .catch(function () {
        continueBtn.disabled = false;
        continueBtn.textContent = "Submit";
        errorText.textContent = "Something went wrong. Please try again.";
      });
  });

  renderQuestion();
})();

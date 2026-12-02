(function () {
  const STEPS = {
    copy: {
      envLabel: "Copied to Windows Clipboard (Ctrl + C)",
      badge: "CanIncludeInClipboardHistory = 0",
      badgeClass: "ok",
      code:
        "# Copied from local .env or terminal:\n" +
        "DATABASE_URL=postgres://admin:s3cr3t@db.internal:5432/app\n" +
        "AUTH_HEADER=Authorization: Bearer tok_9f8a7b6c5d4e3f2a1b0c998877\n\n" +
        "[Win32 Clipboard Guard]\n" +
        "  CanIncludeInClipboardHistory = 0  (Hidden from Win+V)\n" +
        "  CanUploadToCloudClipboard    = 0  (Blocked from Cloud Sync)\n" +
        "  Auto-Clear Timer             = 45s",
      title: "Automatic protection the moment you press Ctrl+C",
      desc: "ClipShield listens to native Windows clipboard events, filters non-text/oversized payloads immediately, and detects secrets in under a millisecond.",
      bullets: [
        "Windows omits the entry from Win+V Clipboard History and Cloud Clipboard sync.",
        "Zero modification to your local paste if you only needed to move credentials locally.",
        "Auto-wipes the protected clipboard after 45s (configurable) so secrets do not linger."
      ]
    },
    sanitize: {
      envLabel: "Pasted into ChatGPT / Claude / Slack (Ctrl + Alt + V)",
      badge: "Originals Kept in RAM Vault Only",
      badgeClass: "cyan",
      code:
        "Fix TLS verify mode and backoff for:\n" +
        "DATABASE_URL=postgres://[URI_CREDENTIAL_1]@db.internal:5432/app\n" +
        "AUTH_HEADER=Authorization: Bearer [BEARER_TOKEN_1]\n\n" +
        "[RAM RestoreMap — Scrubbed Ephemeral Memory]\n" +
        "  [URI_CREDENTIAL_1] -> (held in RAM only, 300s expiry)\n" +
        "  [BEARER_TOKEN_1]   -> (held in RAM only, 300s expiry)",
      title: "Safe deterministic placeholders for AI prompts",
      desc: "Pressing Ctrl+Alt+V swaps secrets for collision-free placeholders while respecting Ctrl+Shift+V for normal plain-text pasting.",
      bullets: [
        "Duplicate secrets share one placeholder ([API_KEY_1]) so AI keeps code references consistent.",
        "Never writes plaintext secrets to logs or config.json on disk.",
        "Zero backtracking std::regex — hashes, UUIDs, and timestamps remain untouched."
      ]
    },
    restore: {
      envLabel: "Restored Locally from AI Reply (Ctrl + Alt + R)",
      badge: "Win+V Still Suppressed = 0",
      badgeClass: "ok",
      code:
        "# AI reply copied with placeholders, then restored via Ctrl+Alt+R:\n" +
        "DATABASE_URL=postgres://admin:s3cr3t@db.internal:5432/app?sslmode=verify-full\n" +
        "AUTH_HEADER=Authorization: Bearer tok_9f8a7b6c5d4e3f2a1b0c998877\n\n" +
        "[Win32 Clipboard Guard]\n" +
        "  CanIncludeInClipboardHistory = 0  (Restored secret stays hidden from Win+V)",
      title: "One shortcut re-hydrates the AI reply locally",
      desc: "Copy the AI's updated config snippet and press Ctrl+Alt+R. ClipShield restores placeholders in a single pass with full Win+V exclusion.",
      bullets: [
        "Single-pass restoration is immune to chained/recursive placeholder collisions.",
        "Restored clipboard immediately arms Win+V suppression and auto-clear countdown.",
        "Works completely offline across terminals, IDEs, and editors."
      ]
    },
    lock: {
      envLabel: "Session Lock / Console Disconnect (Win + L)",
      badge: "SecureZeroMemory Executed",
      badgeClass: "warn",
      code:
        "[WM_WTSSESSION_CHANGE -> WTS_SESSION_LOCK]\n" +
        "  1. Clear protected Windows clipboard (EmptyClipboard)\n" +
        "  2. SecureZeroMemory() across all RestoreMap entries & UTF-16/UTF-8 buffers\n" +
        "  3. Active secrets in RAM: 0 bytes",
      title: "Instant cryptographic memory scrub when you step away",
      desc: "ClipShield subscribes to Windows session notifications via WTSRegisterSessionNotification and immediately wipes RAM on screen lock.",
      bullets: [
        "Triggers automatically on Win+L, console disconnect, or Remote Desktop disconnect.",
        "Scrubs temporary buffers with compiler-barrier SecureWipe / SecureZeroMemory.",
        "Pause preference stays intact while active secret state resets unconditionally."
      ]
    }
  };

  const tabs = document.querySelectorAll(".flow-tab");
  const envLabel = document.getElementById("flow-env-label");
  const statusBadge = document.getElementById("flow-status-badge");
  const codeEl = document.getElementById("flow-code");
  const titleEl = document.getElementById("flow-title");
  const descEl = document.getElementById("flow-desc");
  const bulletsEl = document.getElementById("flow-bullets");

  function renderStep(key) {
    const s = STEPS[key];
    if (!s) return;
    tabs.forEach((btn) => {
      const isActive = btn.dataset.step === key;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    envLabel.textContent = s.envLabel;
    statusBadge.textContent = s.badge;
    statusBadge.className = "status-badge " + s.badgeClass;
    codeEl.textContent = s.code;
    titleEl.textContent = s.title;
    descEl.textContent = s.desc;
    bulletsEl.innerHTML = "";
    s.bullets.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      bulletsEl.appendChild(li);
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => renderStep(btn.dataset.step));
  });
  renderStep("copy");

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      if (!text) return;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch (_err) {
        btn.textContent = "Copy failed";
        setTimeout(() => { btn.textContent = orig; }, 1600);
      }
    });
  });
})();

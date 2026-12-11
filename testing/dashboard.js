 (() => {
  const userEmailEl = document.getElementById("current-user-email");
  const bannerEl = document.getElementById("dashboard-banner");
  const bannerTextEl = document.getElementById("dashboard-banner-text");
  const bannerCloseBtn = document.getElementById("banner-close-btn");

  const scoreEl = document.getElementById("footprint-score");
  const gaugeFillEl = document.getElementById("gauge-fill");
  const scoreRiskBadgeEl = document.getElementById("score-risk-badge");
  const scoreCaptionEl = document.getElementById("score-caption");
  const totalAccountsEl = document.getElementById("total-accounts");
  const dedupHintEl = document.getElementById("dedup-hint");
  const connectedGmailCountEl = document.getElementById("connected-gmail-count");
  const highRiskCountEl = document.getElementById("high-risk-count");

  const gmailListEl = document.getElementById("gmail-list");
  const categoryPillsEl = document.getElementById("category-pills");

  const searchInput = document.getElementById("search-input");
  const riskFilter = document.getElementById("risk-filter");
  const gmailFilter = document.getElementById("gmail-filter");
  const accountsTbody = document.getElementById("accounts-tbody");
  const emptyTableState = document.getElementById("empty-table-state");

  const scanProgressBox = document.getElementById("scan-progress-box");
  const scanStageTitle = document.getElementById("scan-stage-title");
  const scanStageDetail = document.getElementById("scan-stage-detail");

  const addGmailBtn = document.getElementById("add-gmail-btn");
  const rescanAllBtn = document.getElementById("rescan-all-btn");
  const exportCsvBtn = document.getElementById("export-csv-btn");

  const oauthModal = document.getElementById("oauth-modal");
  const oauthCloseBtn = document.getElementById("oauth-close-btn");
  const oauthDenyBtn = document.getElementById("oauth-deny-btn");
  const oauthAllowBtn = document.getElementById("oauth-allow-btn");
  const newGmailInput = document.getElementById("new-gmail-input");
  const newGmailError = document.getElementById("new-gmail-error");

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 66; // r = 66 in dashboard.html

  let activeCategory = "ALL";
  let lastAnimatedScore = 0;

  // Display signed-in user email if passed from login.html
  const savedUserEmail = sessionStorage.getItem("dfs_user_email");
  if (savedUserEmail) {
    userEmailEl.textContent = savedUserEmail;
  }

  // Initial state (replace with fetch("/api/dashboard") when wired to Spring Boot + MySQL)
  const state = {
    gmails: [
      { email: "narayan.personal@gmail.com", lastScanned: "2026-12-10" },
      { email: "narayan.college@gmail.com", lastScanned: "2026-12-10" }
    ],
    duplicatesMerged: 2,
    accounts: [
      {
        id: 1,
        name: "HDFC NetBanking",
        domain: "hdfcbank.com",
        category: "Banking",
        gmails: ["narayan.personal@gmail.com"],
        verifiedDate: "2021-04-18",
        risk: "High",
        reason: "Financial account • Verified > 5 yrs ago",
        reviewed: false
      },
      {
        id: 2,
        name: "Amazon India",
        domain: "amazon.in",
        category: "Shopping",
        gmails: ["narayan.personal@gmail.com", "narayan.college@gmail.com"],
        verifiedDate: "2020-11-02",
        risk: "High",
        reason: "Saved payment risk • Found in 2 inboxes",
        reviewed: false
      },
      {
        id: 3,
        name: "Instagram",
        domain: "instagram.com",
        category: "Social Media",
        gmails: ["narayan.personal@gmail.com"],
        verifiedDate: "2022-07-14",
        risk: "Medium",
        reason: "Social profile • Over 4 years old",
        reviewed: false
      },
      {
        id: 4,
        name: "Flipkart",
        domain: "flipkart.com",
        category: "Shopping",
        gmails: ["narayan.personal@gmail.com"],
        verifiedDate: "2021-08-29",
        risk: "High",
        reason: "Shopping account • Dormant > 4 years",
        reviewed: false
      },
      {
        id: 5,
        name: "GitHub",
        domain: "github.com",
        category: "Developer",
        gmails: ["narayan.college@gmail.com"],
        verifiedDate: "2024-09-10",
        risk: "Low",
        reason: "Recent verification • Active developer tool",
        reviewed: true
      },
      {
        id: 6,
        name: "Coursera",
        domain: "coursera.org",
        category: "Learning",
        gmails: ["narayan.college@gmail.com"],
        verifiedDate: "2023-02-19",
        risk: "Medium",
        reason: "Learning portal • Inactive > 3 years",
        reviewed: false
      },
      {
        id: 7,
        name: "LinkedIn",
        domain: "linkedin.com",
        category: "Social Media",
        gmails: ["narayan.personal@gmail.com", "narayan.college@gmail.com"],
        verifiedDate: "2023-06-05",
        risk: "Medium",
        reason: "Public profile • Linked across 2 inboxes",
        reviewed: false
      },
      {
        id: 8,
        name: "NPTEL",
        domain: "nptel.ac.in",
        category: "Learning",
        gmails: ["narayan.college@gmail.com"],
        verifiedDate: "2025-01-21",
        risk: "Low",
        reason: "Recent academic account",
        reviewed: true
      },
      {
        id: 9,
        name: "Paytm",
        domain: "paytm.com",
        category: "Banking",
        gmails: ["narayan.personal@gmail.com"],
        verifiedDate: "2022-01-11",
        risk: "High",
        reason: "Digital wallet • Financial exposure",
        reviewed: false
      },
      {
        id: 10,
        name: "Reddit",
        domain: "reddit.com",
        category: "Social Media",
        gmails: ["narayan.personal@gmail.com"],
        verifiedDate: "2020-05-03",
        risk: "Medium",
        reason: "Dormant social account (> 6 yrs)",
        reviewed: false
      }
    ]
  };

  // Sample pool used when simulating a newly connected Gmail scan
  const extraScanPool = [
    {
      name: "Spotify",
      domain: "spotify.com",
      category: "Social Media",
      verifiedDate: "2022-03-15",
      risk: "Low",
      reason: "Entertainment subscription"
    },
    {
      name: "Myntra",
      domain: "myntra.com",
      category: "Shopping",
      verifiedDate: "2021-10-12",
      risk: "High",
      reason: "Old shopping account (> 4 yrs)"
    },
    {
      name: "Udemy",
      domain: "udemy.com",
      category: "Learning",
      verifiedDate: "2023-08-04",
      risk: "Low",
      reason: "Course platform account"
    },
    {
      name: "Amazon India",
      domain: "amazon.in",
      category: "Shopping",
      verifiedDate: "2020-11-02",
      risk: "High",
      reason: "Saved payment risk • Duplicate merged"
    },
    {
      name: "HackerRank",
      domain: "hackerrank.com",
      category: "Developer",
      verifiedDate: "2024-11-18",
      risk: "Low",
      reason: "Coding assessment account"
    }
  ];

  function showBanner(message, type = "info") {
    bannerTextEl.textContent = message;
    bannerEl.className = `banner ${type}`;
  }

  function hideBanner() {
    bannerEl.className = "banner hidden";
    bannerTextEl.textContent = "";
  }

  bannerCloseBtn.addEventListener("click", hideBanner);

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("oauth") === "denied") {
    showBanner(
      "Permission denied: Google OAuth authorization was cancelled. No Gmail data was accessed.",
      "error"
    );
  }

  function calculateFootprintScore() {
    if (state.accounts.length === 0) return 0;

    let points = 0;
    state.accounts.forEach((acc) => {
      if (acc.reviewed) {
        points += 2;
        return;
      }
      if (acc.risk === "High") points += 11;
      else if (acc.risk === "Medium") points += 6;
      else points += 3;
    });

    return Math.min(100, points);
  }

  function animateValue(el, from, to, duration = 550) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) {
      el.textContent = String(to);
      return;
    }
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function renderSummary() {
    const score = calculateFootprintScore();
    const highRiskCount = state.accounts.filter((a) => a.risk === "High" && !a.reviewed).length;

    // Animate circular SVG gauge
    const offset = GAUGE_CIRCUMFERENCE * (1 - score / 100);
    gaugeFillEl.style.strokeDasharray = `${GAUGE_CIRCUMFERENCE}`;
    requestAnimationFrame(() => {
      gaugeFillEl.style.strokeDashoffset = `${offset}`;
    });

    animateValue(scoreEl, lastAnimatedScore, score, 600);
    lastAnimatedScore = score;

    if (score >= 70) {
      gaugeFillEl.style.stroke = "#dc2626";
      scoreRiskBadgeEl.textContent = "High Risk";
      scoreRiskBadgeEl.className = "risk-badge risk-High";
      scoreCaptionEl.textContent = "High exposure detected. Review dormant banking & shopping accounts.";
    } else if (score >= 40) {
      gaugeFillEl.style.stroke = "#d97706";
      scoreRiskBadgeEl.textContent = "Moderate Risk";
      scoreRiskBadgeEl.className = "risk-badge risk-Medium";
      scoreCaptionEl.textContent = "Review unverified or older accounts below to shrink your footprint.";
    } else {
      gaugeFillEl.style.stroke = "#16a34a";
      scoreRiskBadgeEl.textContent = "Low Risk";
      scoreRiskBadgeEl.className = "risk-badge risk-Low";
      scoreCaptionEl.textContent = "Great privacy posture! Your discovered accounts are well managed.";
    }

    totalAccountsEl.textContent = String(state.accounts.length);
    dedupHintEl.textContent = `${state.duplicatesMerged} duplicates merged`;
    connectedGmailCountEl.textContent = String(state.gmails.length);
    highRiskCountEl.textContent = String(highRiskCount);
  }

  function renderGmailList() {
    gmailListEl.innerHTML = "";
    const previousSelection = gmailFilter.value;
    gmailFilter.innerHTML = '<option value="ALL">All Gmail Accounts</option>';

    if (state.gmails.length === 0) {
      gmailListEl.innerHTML =
        '<p class="empty-state">No Gmail accounts connected yet. Click "+ Add Gmail" to start scanning.</p>';
      return;
    }

    state.gmails.forEach((gmail) => {
      const linkedCount = state.accounts.filter((a) => a.gmails.includes(gmail.email)).length;

      const card = document.createElement("div");
      card.className = "gmail-item";
      card.innerHTML = `
        <div class="gmail-info">
          <span class="gmail-address">${escapeHtml(gmail.email)}</span>
          <span class="gmail-meta">${linkedCount} accounts • Scanned ${escapeHtml(gmail.lastScanned)}</span>
        </div>
        <div class="gmail-actions">
          <button type="button" class="mini-btn" data-rescan="${escapeHtml(gmail.email)}">Rescan</button>
          <button type="button" class="mini-btn danger" data-remove="${escapeHtml(gmail.email)}">Remove</button>
        </div>
      `;
      gmailListEl.appendChild(card);

      const option = document.createElement("option");
      option.value = gmail.email;
      option.textContent = gmail.email;
      gmailFilter.appendChild(option);
    });

    if ([...gmailFilter.options].some((o) => o.value === previousSelection)) {
      gmailFilter.value = previousSelection;
    }
  }

  function renderCategoryPills() {
    const categories = ["ALL", "Banking", "Social Media", "Shopping", "Learning", "Developer"];
    categoryPillsEl.innerHTML = "";

    categories.forEach((cat) => {
      const count =
        cat === "ALL"
          ? state.accounts.length
          : state.accounts.filter((a) => a.category === cat).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-pill${activeCategory === cat ? " active" : ""}`;
      btn.innerHTML = `
        <span>${cat === "ALL" ? "All Categories" : escapeHtml(cat)}</span>
        <span class="pill-count">${count}</span>
      `;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryPills();
        renderAccountsTable();
      });
      categoryPillsEl.appendChild(btn);
    });
  }

  function getFilteredAccounts() {
    const query = searchInput.value.trim().toLowerCase();
    const risk = riskFilter.value;
    const gmail = gmailFilter.value;

    return state.accounts.filter((acc) => {
      const matchesQuery =
        !query ||
        acc.name.toLowerCase().includes(query) ||
        acc.domain.toLowerCase().includes(query);
      const matchesCat = activeCategory === "ALL" || acc.category === activeCategory;
      const matchesRisk = risk === "ALL" || acc.risk === risk;
      const matchesGmail = gmail === "ALL" || acc.gmails.includes(gmail);
      return matchesQuery && matchesCat && matchesRisk && matchesGmail;
    });
  }

  function renderAccountsTable() {
    const rows = getFilteredAccounts();
    accountsTbody.innerHTML = "";
    emptyTableState.classList.toggle("hidden", rows.length > 0);

    rows.forEach((acc, index) => {
      const tr = document.createElement("tr");
      tr.style.animationDelay = `${Math.min(index * 35, 280)}ms`;

      const gmailChips = acc.gmails
        .map((g) => `<span class="gmail-chip">${escapeHtml(g)}</span>`)
        .join("");

      tr.innerHTML = `
        <td class="site-cell">
          <strong>${escapeHtml(acc.name)}</strong>
          <span>${escapeHtml(acc.domain)}</span>
        </td>
        <td><span class="category-tag">${escapeHtml(acc.category)}</span></td>
        <td><div class="gmail-chips">${gmailChips}</div></td>
        <td>${escapeHtml(acc.verifiedDate)}</td>
        <td>
          <span class="risk-badge risk-${escapeHtml(acc.risk)}">${escapeHtml(acc.risk)}</span>
          <span class="risk-reason">${escapeHtml(acc.reason)}</span>
        </td>
        <td>
          <button type="button" class="action-btn${acc.reviewed ? " reviewed" : ""}" data-toggle-review="${acc.id}">
            ${acc.reviewed ? "Reviewed ✓" : "Mark Reviewed"}
          </button>
        </td>
      `;
      accountsTbody.appendChild(tr);
    });
  }

  function renderAll() {
    renderSummary();
    renderGmailList();
    renderCategoryPills();
    renderAccountsTable();
  }

  // Gmail Rescan / Remove
  gmailListEl.addEventListener("click", async (event) => {
    const rescanEmail = event.target.getAttribute("data-rescan");
    const removeEmail = event.target.getAttribute("data-remove");

    if (rescanEmail) {
      await runScanSequence(rescanEmail, false);
    } else if (removeEmail) {
      state.gmails = state.gmails.filter((g) => g.email !== removeEmail);
      state.accounts = state.accounts
        .map((acc) => ({
          ...acc,
          gmails: acc.gmails.filter((g) => g !== removeEmail)
        }))
        .filter((acc) => acc.gmails.length > 0);

      showBanner(`Removed ${removeEmail} and updated discovered accounts.`, "info");
      renderAll();
    }
  });

  // Mark Reviewed toggle
  accountsTbody.addEventListener("click", (event) => {
    const idAttr = event.target.getAttribute("data-toggle-review");
    if (!idAttr) return;
    const account = state.accounts.find((a) => a.id === Number(idAttr));
    if (!account) return;
    account.reviewed = !account.reviewed;
    renderSummary();
    renderAccountsTable();
  });

  [searchInput, riskFilter, gmailFilter].forEach((el) => {
    el.addEventListener("input", renderAccountsTable);
    el.addEventListener("change", renderAccountsTable);
  });

  // 4-step scan animation (replace with Spring Boot API calls)
  async function runScanSequence(targetEmail, isNewAccount) {
    hideBanner();
    addGmailBtn.disabled = true;
    rescanAllBtn.disabled = true;
    scanProgressBox.classList.remove("hidden");

    const stages = [
      ["1/4 Connecting via Google OAuth 2.0...", `Authorizing read-only access for ${targetEmail}`],
      ["2/4 Scanning verification emails...", "Extracting sender domains without storing email bodies"],
      ["3/4 Deduplicating & categorizing...", "Merging websites across connected Gmail inboxes"],
      ["4/4 Updating Footprint Score...", "Recalculating privacy risk exposure"]
    ];

    for (const [title, detail] of stages) {
      scanStageTitle.textContent = title;
      scanStageDetail.textContent = detail;
      await new Promise((r) => setTimeout(r, 420));
    }

    const today = new Date().toISOString().slice(0, 10);

    if (isNewAccount) {
      state.gmails.push({ email: targetEmail, lastScanned: today });

      let added = 0;
      let merged = 0;

      extraScanPool.forEach((candidate) => {
        const existing = state.accounts.find((a) => a.domain === candidate.domain);
        if (existing) {
          if (!existing.gmails.includes(targetEmail)) {
            existing.gmails.push(targetEmail);
            merged += 1;
          }
        } else {
          state.accounts.unshift({
            id: Date.now() + Math.floor(Math.random() * 10000),
            name: candidate.name,
            domain: candidate.domain,
            category: candidate.category,
            gmails: [targetEmail],
            verifiedDate: candidate.verifiedDate,
            risk: candidate.risk,
            reason: candidate.reason,
            reviewed: false
          });
          added += 1;
        }
      });

      state.duplicatesMerged += merged;
      showBanner(
        `Scanned ${targetEmail}: ${added} new accounts found and ${merged} duplicates merged.`,
        "success"
      );
    } else {
      const target = state.gmails.find((g) => g.email === targetEmail);
      if (target) target.lastScanned = today;
      showBanner(`Rescan completed for ${targetEmail}.`, "success");
    }

    scanProgressBox.classList.add("hidden");
    addGmailBtn.disabled = false;
    rescanAllBtn.disabled = false;
    renderAll();
  }

  rescanAllBtn.addEventListener("click", async () => {
    if (state.gmails.length === 0) {
      showBanner("Connect at least one Gmail account before scanning.", "info");
      return;
    }
    await runScanSequence("all connected Gmail accounts", false);
  });

  // OAuth Modal controls
  function openOAuthModal() {
    newGmailInput.value = "";
    newGmailError.textContent = "";
    oauthModal.classList.remove("hidden");
    newGmailInput.focus();
  }

  function closeOAuthModal() {
    oauthModal.classList.add("hidden");
  }

  addGmailBtn.addEventListener("click", openOAuthModal);
  oauthCloseBtn.addEventListener("click", closeOAuthModal);

  oauthDenyBtn.addEventListener("click", () => {
    closeOAuthModal();
    showBanner(
      "Permission denied: Google OAuth authorization was cancelled. Returning to dashboard without scanning.",
      "error"
    );
  });

  oauthAllowBtn.addEventListener("click", async () => {
    const email = newGmailInput.value.trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      newGmailError.textContent = "Enter a valid Gmail address.";
      return;
    }
    if (state.gmails.some((g) => g.email.toLowerCase() === email)) {
      newGmailError.textContent = "This Gmail account is already connected.";
      return;
    }

    closeOAuthModal();
    // For Spring Security OAuth2 Client, redirect instead:
    // window.location.href = `/oauth2/authorization/google?login_hint=${encodeURIComponent(email)}`;
    await runScanSequence(email, true);
  });

  // Export CSV
  exportCsvBtn.addEventListener("click", () => {
    const rows = getFilteredAccounts();
    const headers = ["Website", "Domain", "Category", "Gmail Accounts", "First Verified", "Risk", "Reviewed"];
    const csvLines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          csvCell(r.name),
          csvCell(r.domain),
          csvCell(r.category),
          csvCell(r.gmails.join("; ")),
          csvCell(r.verifiedDate),
          csvCell(r.risk),
          csvCell(r.reviewed ? "Yes" : "No")
        ].join(",")
      )
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "digital-footprint-accounts.csv";
    link.click();
    URL.revokeObjectURL(url);
  });

  function csvCell(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  renderAll();
})();

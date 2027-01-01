"use strict";

const rates = { USD: 3.6725, GBP: 4.6658, EUR: 3.9281, INR: 0.0441 };
const walletNames = { AED: "UAE dirham", USD: "US dollar", EUR: "Euro", GBP: "British pound" };
const transactions = [
  { name: "Atlas Digital LLC", detail: "International transfer · USD", date: "24 Jun, 2024", status: "Completed", amount: "− AED 8,450.00", type: "sent", symbol: "A", color: "#e9effb", ink: "#647db3" },
  { name: "Lumen Creative", detail: "Client payment · AED", date: "23 Jun, 2024", status: "Completed", amount: "+ AED 12,800.00", type: "received", symbol: "L", color: "#f7e9ef", ink: "#aa6e87" },
  { name: "Cloudline Software", detail: "Monthly subscription · USD", date: "22 Jun, 2024", status: "Pending", amount: "− AED 1,285.38", type: "sent", symbol: "C", color: "#e7f2ef", ink: "#538878" },
  { name: "Northstar Supply Co.", detail: "Supplier payment · GBP", date: "20 Jun, 2024", status: "Completed", amount: "− AED 4,120.00", type: "sent", symbol: "N", color: "#f7efe0", ink: "#ad884e" },
  { name: "Brightworks FZE", detail: "Invoice #BW-2048 · AED", date: "19 Jun, 2024", status: "Completed", amount: "+ AED 6,250.00", type: "received", symbol: "B", color: "#eeeafb", ink: "#8170ad" }
];

const list = document.querySelector("#transaction-list");
const emptyState = document.querySelector("#empty-state");
const formatAed = (amount) => `AED ${Number(amount).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
let currentFilter = "all";
let modalMode = "send";
let balanceHidden = false;
let toastTimer;
let authMode = "signup";
let demoProfile = { name: "Amira", business: "Northstar Studio" };
let walletDetailTrigger = null;

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  document.querySelectorAll(".signup-only").forEach((field) => {
    field.hidden = !isSignup;
    field.querySelector("input").required = isSignup;
  });
  document.querySelector("#auth-title").textContent = isSignup ? "Create your account" : "Welcome back";
  document.querySelector("#auth-subtitle").textContent = isSignup
    ? "Get started with a few details. It only takes a minute."
    : "Log in to explore your Zenda business dashboard.";
  document.querySelector("#auth-submit").innerHTML = isSignup
    ? 'Continue to a few questions <span>→</span>'
    : 'Log in to demo <span>→</span>';
  document.querySelector("#auth-password").autocomplete = isSignup ? "new-password" : "current-password";
  document.querySelector("#auth-login-note").hidden = isSignup;
  document.querySelector("#signup-tab").classList.toggle("selected", isSignup);
  document.querySelector("#login-tab").classList.toggle("selected", !isSignup);
  document.querySelector("#signup-tab").setAttribute("aria-selected", String(isSignup));
  document.querySelector("#login-tab").setAttribute("aria-selected", String(!isSignup));
}

function showSurvey() {
  document.querySelector("#auth-form-view").hidden = true;
  document.querySelector("#survey-view").hidden = false;
  document.querySelector("#discovery-channel").focus();
}

function showDashboard() {
  document.querySelector("#auth-screen").hidden = true;
  document.querySelector("#dashboard-shell").hidden = false;
  document.querySelector(".welcome-row h1").innerHTML = `Good morning, ${escapeHtml(demoProfile.name)} <span class="wave">✳</span>`;
  document.querySelector(".workspace-name strong").textContent = demoProfile.business;
  document.querySelector(".workspace-icon").textContent = demoProfile.business.slice(0, 1).toUpperCase();
  const initials = demoProfile.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  document.querySelectorAll(".profile-avatar,.top-avatar").forEach((avatar) => { avatar.textContent = initials; });
  document.querySelector(".profile-name strong").textContent = demoProfile.name;
}

function setSidebarOpen(open) {
  const isMobile = window.matchMedia("(max-width: 790px)").matches;
  const sidebar = document.querySelector("#sidebar");
  const dashboard = document.querySelector("#dashboard-shell");
  const toggle = document.querySelector("#menu-toggle");
  const backdrop = document.querySelector("#sidebar-backdrop");
  if (isMobile) {
    const wasOpen = sidebar.classList.contains("open");
    sidebar.classList.remove("collapsed");
    dashboard.classList.remove("sidebar-collapsed");
    sidebar.classList.toggle("open", open);
    sidebar.inert = !open;
    backdrop.hidden = !open;
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    toggle.title = open ? "Close navigation" : "Open navigation";
    toggle.textContent = open ? "×" : "☰";
    if (wasOpen && !open) toggle.focus({ preventScroll: true });
  } else {
    sidebar.classList.remove("open");
    sidebar.inert = false;
    sidebar.classList.toggle("collapsed", !open);
    dashboard.classList.toggle("sidebar-collapsed", !open);
    backdrop.hidden = true;
    toggle.setAttribute("aria-label", open ? "Collapse navigation" : "Expand navigation");
    toggle.title = open ? "Collapse navigation" : "Expand navigation";
    toggle.textContent = "☰";
  }
  toggle.setAttribute("aria-expanded", String(open));
}

function closeMobileSidebar() {
  if (window.matchMedia("(max-width: 790px)").matches) setSidebarOpen(false);
}

const sidebarMedia = window.matchMedia("(max-width: 790px)");
setSidebarOpen(!sidebarMedia.matches);
sidebarMedia.addEventListener("change", () => setSidebarOpen(!sidebarMedia.matches));

document.querySelector("#signup-tab").addEventListener("click", () => setAuthMode("signup"));
document.querySelector("#login-tab").addEventListener("click", () => setAuthMode("login"));
document.querySelector("#auth-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (authMode === "signup") {
    const name = document.querySelector("#auth-name").value.trim();
    const business = document.querySelector("#auth-business").value.trim();
    if (!name || !business) return;
    demoProfile = { name: name.split(/\s+/)[0], business };
    form.reset();
    showSurvey();
  } else {
    const savedSurvey = localStorage.getItem("zenda-discovery-survey");
    form.reset();
    if (savedSurvey) showDashboard();
    else showSurvey();
  }
});

document.querySelector("#survey-back").addEventListener("click", () => {
  document.querySelector("#survey-view").hidden = true;
  document.querySelector("#auth-form-view").hidden = false;
  document.querySelector("#auth-email").focus();
});
document.querySelectorAll('input[name="wasReferred"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const referred = document.querySelector('input[name="wasReferred"]:checked')?.value === "Yes";
    document.querySelector("#referral-detail").hidden = !referred;
    document.querySelector("#referrer-name").required = referred;
  });
});
document.querySelectorAll('input[name="lookingFor"]').forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    const hasSelection = document.querySelector('input[name="lookingFor"]:checked') !== null;
    document.querySelector("#looking-error").hidden = hasSelection;
  });
});
document.querySelector("#survey-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const lookingFor = [...form.querySelectorAll('input[name="lookingFor"]:checked')].map((input) => input.value);
  if (lookingFor.length === 0) {
    document.querySelector("#looking-error").hidden = false;
    form.querySelector('input[name="lookingFor"]').focus();
    return;
  }
  if (!form.reportValidity()) return;
  const answers = Object.fromEntries(new FormData(form));
  answers.lookingFor = lookingFor;
  try {
    localStorage.setItem("zenda-discovery-survey", JSON.stringify(answers));
  } catch {
    showToast("Couldn't save answers in this browser. You can still explore the demo.");
  }
  showDashboard();
});

function renderTransactions() {
  const visible = transactions.filter((item) => currentFilter === "all" || item.type === currentFilter);
  list.innerHTML = visible.map((item) => `
    <tr>
      <td><div class="transaction-name"><span class="transaction-logo" style="background:${item.color};color:${item.ink}">${item.symbol}</span>
        <span class="transaction-name-text"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.detail)}</small></span></div></td>
      <td>${escapeHtml(item.date)}</td>
      <td><span class="status-pill ${item.status === "Pending" ? "status-pending" : "status-completed"}">${item.status}</span></td>
      <td class="amount-cell ${item.type === "received" ? "incoming" : ""}">${escapeHtml(item.amount)}</td>
    </tr>`).join("");
  emptyState.hidden = visible.length > 0;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function updateQuote() {
  const amount = Number(document.querySelector("#amount").value);
  const currency = document.querySelector("#currency").value;
  document.querySelector("#quote-value").textContent = Number.isFinite(amount) && amount > 0
    ? formatAed(amount * rates[currency])
    : "—";
}

function formatWalletAmount(amount, currency) {
  return `${Number(amount).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

function openWalletDetails(button) {
  const currency = button.dataset.walletCurrency;
  const amount = Number(button.dataset.walletAmount);
  if (!walletNames[currency] || !Number.isFinite(amount) || amount < 0) {
    showToast("Wallet details are unavailable.");
    return;
  }
  walletDetailTrigger = button;
  document.querySelector("#wallet-detail-icon").textContent = button.querySelector(".wallet-currency-icon").textContent;
  document.querySelector("#wallet-detail-title").textContent = `${currency} wallet`;
  document.querySelector("#wallet-detail-subtitle").textContent = walletNames[currency];
  document.querySelector("#wallet-detail-amount").textContent = formatWalletAmount(amount, currency);
  document.querySelector("#wallet-detail-aed").textContent = formatAed(currency === "AED" ? amount : amount * rates[currency]);

  const activityList = document.querySelector("#wallet-activity-list");
  const activity = transactions.filter((transaction) => transaction.detail.includes(currency)).slice(0, 3);
  activityList.replaceChildren();
  if (activity.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "wallet-activity-empty";
    emptyMessage.textContent = "No sample activity for this wallet yet.";
    activityList.append(emptyMessage);
  } else {
    activity.forEach((transaction) => {
      const row = document.createElement("div");
      row.className = "wallet-activity-row";
      const description = document.createElement("span");
      description.className = "wallet-activity-name";
      const name = document.createElement("strong");
      name.textContent = transaction.name;
      const date = document.createElement("small");
      date.textContent = `${transaction.status} · ${transaction.date}`;
      const value = document.createElement("span");
      value.className = "wallet-activity-amount";
      value.textContent = transaction.amount;
      description.append(name, date);
      row.append(description, value);
      activityList.append(row);
    });
  }
  document.querySelector("#wallet-detail-backdrop").hidden = false;
  document.querySelector("#wallet-detail-close").focus();
}

function closeWalletDetails() {
  document.querySelector("#wallet-detail-backdrop").hidden = true;
  if (walletDetailTrigger?.isConnected) walletDetailTrigger.focus();
  walletDetailTrigger = null;
}

function openModal(mode) {
  modalMode = mode;
  const isSend = mode === "send";
  document.querySelector("#modal-symbol").textContent = isSend ? "↗" : "↙";
  document.querySelector("#modal-title").textContent = isSend ? "Send an international payment" : "Request an international payment";
  document.querySelector("#modal-description").textContent = isSend
    ? "Preview a cross-border business payment. Nothing will be sent."
    : "Create a demo payment request for a client. No invoice or message will be sent.";
  document.querySelector("#submit-payment").innerHTML = isSend ? 'Preview payment <span>→</span>' : 'Create demo request <span>→</span>';
  document.querySelector("#beneficiary").previousElementSibling.textContent = isSend ? "Business or recipient" : "Client or business";
  document.querySelector("#email-field").hidden = !isSend;
  document.querySelector("#quote-box").hidden = !isSend;
  document.querySelector("#modal-backdrop").hidden = false;
  document.querySelector("#beneficiary").focus();
}

function addAssistantMessage(text, kind) {
  const row = document.createElement("div");
  row.className = `chat-row ${kind}`;
  if (kind === "user") {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = text;
    row.append(bubble);
  } else {
    const avatar = document.createElement("span");
    avatar.className = "chat-avatar";
    avatar.textContent = "✳";
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = text;
    row.append(avatar, bubble);
  }
  const chat = document.querySelector("#chat-messages");
  chat.append(row);
  chat.scrollTop = chat.scrollHeight;
}

function assistantReply(question) {
  const text = question.toLowerCase();
  if (text.includes("cash flow") || text.includes("spend") || text.includes("outgoing")) {
    return "Based on this demo data, AED 32,180.50 has gone out this month and AED 84,250.00 has come in. Outgoing payments are 18% lower than the same point last month.";
  }
  if (text.includes("balance") || text.includes("how much")) {
    return "Your illustrative business balance is AED 248,560.75. This is sample dashboard data, not a connected bank balance.";
  }
  if (text.includes("payment") || text.includes("transfer") || text.includes("send")) {
    return "You can preview an international payment with the Send money button. This demo shows an indicative AED conversion and does not send funds.";
  }
  if (text.includes("rate") || text.includes("exchange") || text.includes("currency")) {
    return "The dashboard shows illustrative mid-market rates for USD, GBP, EUR, and INR. Actual provider rates and fees can differ.";
  }
  return "I can summarize the sample cash flow, balance, exchange rates, or explain how to preview a transfer. What would you like to explore?";
}

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => openModal(button.dataset.openModal));
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
    renderTransactions();
  });
});

document.querySelector("#balance-toggle").addEventListener("click", (event) => {
  balanceHidden = !balanceHidden;
  document.querySelector("#balance-value").innerHTML = balanceHidden ? "••••••<span class='decimal'>.••</span>" : "248,560<span class='decimal'>.75</span>";
  event.currentTarget.setAttribute("aria-label", balanceHidden ? "Show balance" : "Hide balance");
});

document.querySelector("#amount").addEventListener("input", updateQuote);
document.querySelector("#currency").addEventListener("change", updateQuote);
document.querySelector("#payment-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = document.querySelector("#beneficiary").value.trim();
  const amount = Number(document.querySelector("#amount").value);
  if (!name || !Number.isFinite(amount) || amount <= 0) return;
  const isSend = modalMode === "send";
  const currency = document.querySelector("#currency").value;
  const aed = amount * rates[currency];
  if (isSend) {
    transactions.unshift({
      name, detail: `Demo transfer · ${currency}`, date: "Today", status: "Pending",
      amount: `− ${formatAed(aed)}`, type: "sent", symbol: name.charAt(0).toUpperCase(),
      color: "#eaf3ee", ink: "#538878"
    });
    currentFilter = "all";
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "all"));
    renderTransactions();
    showToast("Demo transfer preview added. No money was moved.");
  } else {
    showToast(`Demo request for ${name} created locally. Nothing was sent.`);
  }
  document.querySelector("#modal-backdrop").hidden = true;
  form.reset();
  updateQuote();
});

document.querySelector("#modal-close").addEventListener("click", () => {
  document.querySelector("#modal-backdrop").hidden = true;
});
document.querySelector("#modal-backdrop").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.hidden = true;
});
document.querySelectorAll(".wallet-card").forEach((button) => {
  button.addEventListener("click", () => openWalletDetails(button));
});
document.querySelector("#wallet-detail-close").addEventListener("click", closeWalletDetails);
document.querySelector("#wallet-detail-backdrop").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeWalletDetails();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelector("#modal-backdrop").hidden = true;
    closeWalletDetails();
  }
});

document.querySelector("#assistant-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#assistant-question");
  const question = input.value.trim();
  if (!question) return;
  addAssistantMessage(question, "user");
  addAssistantMessage(assistantReply(question), "assistant");
  input.value = "";
});
document.querySelectorAll("[data-ask]").forEach((button) => {
  button.addEventListener("click", () => {
    const question = button.dataset.ask;
    addAssistantMessage(question, "user");
    addAssistantMessage(assistantReply(question), "assistant");
  });
});
document.querySelectorAll("[data-focus-assistant]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#assistant-question").focus();
    document.querySelector("#assistant").scrollIntoView({ behavior: "smooth", block: "center" });
    closeMobileSidebar();
  });
});
document.querySelector("#view-all").addEventListener("click", () => {
  currentFilter = "all";
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "all"));
  renderTransactions();
  document.querySelector("#transactions").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelectorAll("#sidebar .nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = link.hash ? document.querySelector(link.hash) : null;
    if (!target) {
      event.preventDefault();
      showToast("Settings are not available in this demo yet.");
      closeMobileSidebar();
      return;
    }
    document.querySelectorAll("#sidebar .nav-link").forEach((item) => {
      item.classList.toggle("active", item === link);
      if (item === link) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    document.querySelector(".breadcrumb strong").textContent = link.querySelector(".nav-label").textContent;
    closeMobileSidebar();
  });
});
document.querySelector("#menu-toggle").addEventListener("click", () => {
  const isMobile = window.matchMedia("(max-width: 790px)").matches;
  const currentlyOpen = isMobile
    ? document.querySelector("#sidebar").classList.contains("open")
    : !document.querySelector("#sidebar").classList.contains("collapsed");
  setSidebarOpen(!currentlyOpen);
});
document.querySelector("#sidebar-close").addEventListener("click", () => setSidebarOpen(false));
document.querySelector("#sidebar-backdrop").addEventListener("click", () => setSidebarOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && window.matchMedia("(max-width: 790px)").matches) setSidebarOpen(false);
});
document.querySelector(".dismiss-tip").addEventListener("click", () => document.querySelector(".tip-card").remove());

renderTransactions();

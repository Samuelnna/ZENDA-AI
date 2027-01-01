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
let statementData = null;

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

function parseMoney(value) {
  let text = String(value ?? "").trim();
  if (!text) return null;
  const parenthesized = /^\(.*\)$/.test(text);
  if (parenthesized) text = text.slice(1, -1);
  const marker = text.match(/\b(CR|DR)\s*$/i)?.[1]?.toUpperCase();
  text = text.replace(/\b(?:CR|DR)\s*$/i, "").replace(/\b[A-Z]{3}\b/gi, "").replace(/[$€£¥\s]/g, "");
  if (/^-?\d{1,3}(?:\.\d{3})+,\d+$/.test(text)) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else {
    text = text.replace(/,/g, "");
  }
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null;
  const amount = Number(text);
  if (!Number.isFinite(amount)) return null;
  if (parenthesized || marker === "DR") return -Math.abs(amount);
  if (marker === "CR") return Math.abs(amount);
  return amount;
}

function parseCsvRecords(text) {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
  const delimiter = (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ";" : ",";
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === delimiter) {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error("The CSV has an unfinished quoted field.");
  row.push(field.replace(/\r$/, ""));
  if (row.some((cell) => cell.trim())) rows.push(row);
  return rows;
}

function parseCsvStatement(content) {
  const rows = parseCsvRecords(content.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("The CSV needs a header row and at least one transaction.");
  if (rows.length > 5001) throw new Error("This demo can analyze up to 5,000 transactions per file.");
  const headers = rows[0].map((header) => header.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const findColumn = (names) => headers.findIndex((header) => names.includes(header));
  const dateIndex = findColumn(["date", "transactiondate", "posteddate", "bookingdate", "valuedate"]);
  const descriptionIndex = findColumn(["description", "transactiondescription", "details", "name", "payee", "memo", "narrative"]);
  const amountIndex = findColumn(["amount", "transactionamount", "value"]);
  const debitIndex = findColumn(["debit", "debits", "debitamount", "withdrawal", "withdrawals", "moneyout"]);
  const creditIndex = findColumn(["credit", "credits", "creditamount", "deposit", "deposits", "moneyin"]);
  const currencyIndex = findColumn(["currency", "currencycode"]);
  if (amountIndex < 0 && debitIndex < 0 && creditIndex < 0) {
    throw new Error("Add an Amount, Debit, or Credit column to the statement CSV.");
  }

  const entries = [];
  const currencies = new Set();
  rows.slice(1).forEach((cells, rowIndex) => {
    const cell = (columnIndex) => columnIndex < 0 ? "" : (cells[columnIndex] ?? "").trim();
    const amountText = cell(amountIndex);
    const debitText = cell(debitIndex);
    const creditText = cell(creditIndex);
    if (!amountText && !debitText && !creditText) return;
    let amount;
    if (amountIndex >= 0 && amountText) {
      amount = parseMoney(amountText);
    } else {
      const debit = debitText ? parseMoney(debitText) : 0;
      const credit = creditText ? parseMoney(creditText) : 0;
      if ((debitText && debit === null) || (creditText && credit === null)) amount = null;
      else amount = Math.abs(credit) - Math.abs(debit);
    }
    if (amount === null) throw new Error(`Couldn't read the amount on CSV row ${rowIndex + 2}.`);
    const currency = cell(currencyIndex).toUpperCase();
    if (currency) currencies.add(currency);
    entries.push({
      date: cell(dateIndex) || `Row ${rowIndex + 2}`,
      description: cell(descriptionIndex) || "Unlabeled transaction",
      amount
    });
  });
  if (entries.length === 0) throw new Error("No transactions with readable amounts were found.");
  if (currencies.size > 1) throw new Error("This demo can analyze one statement currency at a time.");
  return { entries, currency: currencies.values().next().value ?? null };
}

function parseOfxStatement(content) {
  const currency = content.match(/<CURDEF>\s*([A-Z]{3})/i)?.[1]?.toUpperCase() ?? null;
  const blocks = [...content.matchAll(/<STMTTRN>([\s\S]*?)(?=<STMTTRN>|<\/BANKTRANLIST>|$)/gi)];
  if (blocks.length === 0) throw new Error("No OFX transactions were found.");
  if (blocks.length > 5000) throw new Error("This demo can analyze up to 5,000 transactions per file.");
  const readTag = (block, tag) => block.match(new RegExp(`<${tag}>\\s*([^<\\r\\n]+)`, "i"))?.[1]?.trim() ?? "";
  const entries = blocks.map((match, index) => {
    const block = match[1];
    const amount = parseMoney(readTag(block, "TRNAMT"));
    if (amount === null) throw new Error(`Couldn't read the amount for OFX transaction ${index + 1}.`);
    const rawDate = readTag(block, "DTPOSTED");
    const dateMatch = rawDate.match(/^(\d{4})(\d{2})(\d{2})/);
    const name = readTag(block, "NAME");
    const memo = readTag(block, "MEMO");
    return {
      date: dateMatch ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}` : `Transaction ${index + 1}`,
      description: [name, memo].filter(Boolean).join(" — ") || "Unlabeled transaction",
      amount
    };
  });
  return { entries, currency };
}

function analyzeStatement(parsed, fileName) {
  const income = parsed.entries.reduce((sum, entry) => sum + (entry.amount > 0 ? entry.amount : 0), 0);
  const expenses = parsed.entries.reduce((sum, entry) => sum + (entry.amount < 0 ? Math.abs(entry.amount) : 0), 0);
  const largestExpense = parsed.entries.filter((entry) => entry.amount < 0)
    .sort((left, right) => left.amount - right.amount)[0] ?? null;
  return { ...parsed, fileName, income, expenses, net: income - expenses, largestExpense };
}

function formatStatementAmount(amount) {
  const value = Number(amount).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return statementData?.currency ? `${statementData.currency} ${value}` : `${value} (statement currency)`;
}

function summarizeStatement() {
  const data = statementData;
  const currencyLabel = data.currency ? `${data.currency} ` : "";
  return `${data.entries.length} transactions analyzed · In ${currencyLabel}${data.income.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · Out ${currencyLabel}${data.expenses.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · Net ${currencyLabel}${data.net.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${data.currency ? "" : " (currency not identified)"}.`;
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
  if (text.includes("revenue") && text.includes("profit")) {
    const revenue = extractAmountNearTerm(question, "revenue");
    const profit = extractAmountNearTerm(question, "profit");
    if (revenue !== null && profit !== null && revenue > 0) {
      const expenses = revenue - profit;
      const margin = (profit / revenue) * 100;
      return `With revenue of ${formatQuestionAmount(revenue, question)} and profit of ${formatQuestionAmount(profit, question)}, implied expenses are ${formatQuestionAmount(expenses, question)}. Profit margin = profit ÷ revenue = ${margin.toFixed(1)}%.`;
    }
    return "Profit is what remains after expenses are subtracted from revenue. Profit margin = (profit ÷ revenue) × 100. Share both amounts and I’ll calculate expenses and margin.";
  }
  if (/profit margin|gross margin|net margin/.test(text)) {
    return "Profit margin is the share of revenue left as profit: (profit ÷ revenue) × 100. For example, $28 profit on $100 revenue is a 28% margin.";
  }
  if (/what is (?:revenue|profit|cash flow)|explain (?:revenue|profit|cash flow)/.test(text)) {
    return "Revenue is money earned before costs. Profit is what remains after costs: revenue − expenses = profit. Profit margin shows profit as a percentage of revenue.";
  }
  const arithmetic = question.match(/(-?[\d,]+(?:\.\d+)?)\s*(?:dollars?|AED|USD)?\s*(minus|less|subtract(?:ed)?|plus|add(?:ed)?|[+\-])\s*(\d[\d,]*(?:\.\d+)?)/i);
  if (arithmetic) {
    const left = Number(arithmetic[1].replace(/,/g, ""));
    const right = Number(arithmetic[3].replace(/,/g, ""));
    const result = /plus|add|\+/.test(arithmetic[2].toLowerCase()) ? left + right : left - right;
    return `${left} ${arithmetic[2]} ${right} = ${result.toLocaleString("en-US", { maximumFractionDigits: 2 })}.`;
  }
  if (statementData) return assistantStatementReply(question);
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
  return "I can calculate profit margins, explain common finance terms, summarize cash flow and balances, or answer questions about an uploaded statement. For example: “If revenue is $100 and profit is $28, what is my margin?”";
}

function extractAmountNearTerm(question, term) {
  const amount = "([+-]?[\\d,]+(?:\\.\\d+)?)";
  const before = question.match(new RegExp(`(?:AED|USD|\\$|€|£)?\\s*${amount}\\s*(?:(?:dollars?|dirhams?|AED|USD)\\s*)?(?:of\\s+)?${term}\\b`, "i"));
  const after = question.match(new RegExp(`\\b${term}\\b\\s*(?:is|of|=|:)?\\s*(?:AED|USD|\\$|€|£)?\\s*${amount}`, "i"));
  const match = before ?? after;
  return match ? Number(match[1].replace(/,/g, "")) : null;
}

function formatQuestionAmount(amount, question) {
  const value = Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (/AED|dirham/i.test(question)) return `AED ${value}`;
  if (/USD|dollar|\$/i.test(question)) return `$${value} USD`;
  if (/EUR|euro|€/i.test(question)) return `€${value} EUR`;
  if (/GBP|pound|£/i.test(question)) return `£${value} GBP`;
  return value;
}

function assistantStatementReply(question) {
  const text = question.toLowerCase();
  const data = statementData;
  if (/largest|biggest|top (?:expense|spend)|most expensive/.test(text)) {
    return data.largestExpense
      ? `Your largest outgoing transaction is ${data.largestExpense.description}: ${formatStatementAmount(Math.abs(data.largestExpense.amount))} on ${data.largestExpense.date}. Total outflows in this statement are ${formatStatementAmount(data.expenses)}.`
      : `This statement has no outgoing transactions. Total inflows are ${formatStatementAmount(data.income)}.`;
  }
  if (/how many|number of|count|transactions/.test(text) && !/cash flow|spend|income|expense/.test(text)) {
    return `I found ${data.entries.length} transactions in ${data.fileName}. ${summarizeStatement()}`;
  }
  if (/income|revenue|received|deposit|inflow/.test(text)) {
    return `Total incoming funds in ${data.fileName}: ${formatStatementAmount(data.income)}. Outflows were ${formatStatementAmount(data.expenses)}, leaving net cash movement of ${formatStatementAmount(data.net)}.`;
  }
  if (/spend|outflow|expense|paid|debit|cost/.test(text)) {
    const debitCount = data.entries.filter((entry) => entry.amount < 0).length;
    return `Total outgoing funds in ${data.fileName}: ${formatStatementAmount(data.expenses)} across ${debitCount} debits. Incoming funds were ${formatStatementAmount(data.income)}; net cash movement was ${formatStatementAmount(data.net)}.`;
  }
  if (/net|cash flow|cashflow|profit|summary|summari[sz]e|overview/.test(text)) {
    return summarizeStatement() + (data.largestExpense
      ? ` Largest outgoing item: ${data.largestExpense.description} (${formatStatementAmount(Math.abs(data.largestExpense.amount))}).`
      : "");
  }
  return `I analyzed ${data.entries.length} transactions from ${data.fileName}. ${summarizeStatement()} Ask about total income, total spend, net cash movement, or your largest outgoing transaction.`;
}

function summarizeStatement() {
  const data = statementData;
  const currencyLabel = data.currency ? `${data.currency} ` : "";
  const income = data.income.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const expenses = data.expenses.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const net = data.net.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${data.entries.length} transactions analyzed · In ${currencyLabel}${income} · Out ${currencyLabel}${expenses} · Net ${currencyLabel}${net}${data.currency ? "" : " (currency not identified)"}.`;
}

function formatStatementAmount(amount) {
  const value = Number(amount).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return statementData.currency ? `${statementData.currency} ${value}` : `${value} (statement currency)`;
}

async function handleStatementUpload(file) {
  const status = document.querySelector("#upload-status");
  const summary = document.querySelector("#statement-summary");
  const upload = document.querySelector(".statement-upload");
  const fileInput = document.querySelector("#statement-file");
  if (!file) return;
  statementData = null;
  summary.textContent = "";
  summary.hidden = true;
  if (file.size > 10 * 1024 * 1024) {
    status.textContent = "File is over the 10 MB demo limit. Choose a smaller statement export.";
    fileInput.value = "";
    return;
  }
  const extension = file.name.split(".").pop().toLowerCase();
  if (!["csv", "ofx", "qfx", "txt"].includes(extension)) {
    status.textContent = "Use a CSV, OFX, or QFX export. PDF and photo reading isn't available in this demo.";
    fileInput.value = "";
    return;
  }
  upload.setAttribute("aria-busy", "true");
  status.textContent = `Reading ${file.name} locally…`;
  try {
    const content = await file.text();
    const parsed = ["ofx", "qfx"].includes(extension) || /<STMTTRN>/i.test(content)
      ? parseOfxStatement(content)
      : parseCsvStatement(content);
    statementData = analyzeStatement(parsed, file.name);
    const insight = summarizeStatement();
    summary.textContent = insight;
    summary.hidden = false;
    status.textContent = `${file.name} analyzed in this browser session.`;
    addAssistantMessage(`${insight}${statementData.largestExpense ? ` Largest outgoing: ${statementData.largestExpense.description}, ${formatStatementAmount(Math.abs(statementData.largestExpense.amount))}.` : ""}`, "assistant");
  } catch (error) {
    status.textContent = error instanceof Error ? `Couldn't analyze this statement: ${error.message}` : "Couldn't analyze this statement. Check the file format and try again.";
  } finally {
    upload.removeAttribute("aria-busy");
    fileInput.value = "";
  }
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
document.querySelector("#statement-file").addEventListener("change", (event) => {
  handleStatementUpload(event.currentTarget.files[0]);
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

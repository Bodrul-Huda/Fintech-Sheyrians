let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let settings = JSON.parse(localStorage.getItem("settings")) || {
  name: "User",
  currency: "$",
  darkMode: false,
};

const transactionModal = document.getElementById("transactionModal");
const transactionForm = document.getElementById("transactionForm");
const closeModalBtn = document.getElementById("closeModalBtn");
const addTransactionBtn = document.getElementById("addTransactionBtn");

const transactionTableBody = document.getElementById("transactionTableBody");

const balanceAmount = document.getElementById("balanceAmount");
const incomeAmount = document.getElementById("incomeAmount");
const expenseAmount = document.getElementById("expenseAmount");
const transactionCount = document.getElementById("transactionCount");

const displayName = document.getElementById("displayName");

const userName = document.getElementById("userName");
const currencySelect = document.getElementById("currencySelect");
const darkModeToggle = document.getElementById("darkModeToggle");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const resetDataBtn = document.getElementById("resetDataBtn");

const toast = document.getElementById("toast");

const filterBtns = document.querySelectorAll(".filter-btn");

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

let cashFlowChart;

document.addEventListener("DOMContentLoaded", () => {
  loadSettings();
  renderTransactions();
  updateSummary();
  initChart();
  updateChart();
});

addTransactionBtn.addEventListener("click", () => {
  transactionModal.style.display = "flex";
});

closeModalBtn.addEventListener("click", () => {
  transactionModal.style.display = "none";
});

transactionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const type = document.getElementById("transactionType").value;
  const description = document.getElementById("transactionDescription").value;
  const amount = parseFloat(document.getElementById("transactionAmount").value);
  const date = document.getElementById("transactionDate").value;
  const category = document.getElementById("transactionCategory").value;

  const transaction = {
    id: Date.now(),
    type,
    description,
    amount,
    date,
    category,
  };

  transactions.push(transaction);
  saveTransactions();

  transactionForm.reset();
  transactionModal.style.display = "none";

  renderTransactions();
  updateSummary();
  updateChart();
  showToast("Transaction Added");
});

function renderTransactions(filter = "all") {
  transactionTableBody.innerHTML = "";

  let filtered = transactions;

  if (filter !== "all") {
    filtered = transactions.filter((t) => t.type === filter);
  }

  filtered.forEach((t) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${t.date}</td>
      <td>${t.description}</td>
      <td>${t.category}</td>
      <td>${t.type}</td>
      <td>${settings.currency} ${t.amount.toFixed(2)}</td>
      <td>
        <button onclick="deleteTransaction(${t.id})" class="btn btn-danger">Delete</button>
      </td>
    `;

    transactionTableBody.appendChild(row);
  });
}

window.deleteTransaction = function (id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();

  renderTransactions();
  updateSummary();
  updateChart();

  showToast("Transaction Deleted");
};

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = income - expense;

  incomeAmount.textContent = `${settings.currency} ${income.toFixed(2)}`;
  expenseAmount.textContent = `${settings.currency} ${expense.toFixed(2)}`;
  balanceAmount.textContent = `${settings.currency} ${balance.toFixed(2)}`;
  transactionCount.textContent = transactions.length;
}

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".active-filter").classList.remove("active-filter");

    btn.classList.add("active-filter");

    renderTransactions(btn.dataset.filter);
  });
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");

    const page = link.dataset.page;

    pages.forEach((p) => p.classList.remove("active-page"));
    document.getElementById(page + "Page").classList.add("active-page");
  });
});

function loadSettings() {
  displayName.textContent = settings.name;
  userName.value = settings.name;

  currencySelect.value = settings.currency;
  darkModeToggle.checked = settings.darkMode;

  applyTheme();
}

saveSettingsBtn.addEventListener("click", () => {
  settings.name = userName.value;
  settings.currency = currencySelect.value;
  settings.darkMode = darkModeToggle.checked;

  localStorage.setItem("settings", JSON.stringify(settings));

  displayName.textContent = settings.name;

  applyTheme();
  updateSummary();

  showToast("Settings Saved");
});

resetDataBtn.addEventListener("click", () => {
  if (confirm("Reset all data?")) {
    transactions = [];
    localStorage.removeItem("transactions");

    updateSummary();
    renderTransactions();
    updateChart();

    showToast("Data Reset");
  }
});

darkModeToggle.addEventListener("change", () => {
  settings.darkMode = darkModeToggle.checked;
  localStorage.setItem("settings", JSON.stringify(settings));
  applyTheme();
});

function applyTheme() {
  document.documentElement.setAttribute(
    "data-theme",
    settings.darkMode ? "dark" : "light",
  );
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

function initChart() {
  const ctx = document.getElementById("cashFlowChart").getContext("2d");

  cashFlowChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Income", "Expense"],
      datasets: [
        {
          data: [0, 0],
          backgroundColor: ["#22c55e", "#ef4444"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
    },
  });
}

function updateChart() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  cashFlowChart.data.datasets[0].data = [income, expense];
  cashFlowChart.update();
}

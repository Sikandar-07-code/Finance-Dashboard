// ===== DARK / LIGHT MODE =====
const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

if (localStorage.getItem("theme") === "dark") {
  body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark");
  if (body.classList.contains("dark")) {
    themeToggle.textContent = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    themeToggle.textContent = "🌙";
    localStorage.setItem("theme", "light");
  }
});

// ===== TRANSACTIONS =====
const form = document.querySelector("form");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transaction-list");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Update dashboard
function updateDashboard() {
  let income = 0, expense = 0;

  transactions.forEach(t => {
    if (t.amount > 0) {
      income += t.amount;
    } else {
      expense += Math.abs(t.amount);
    }
  });

  const balance = income - expense;

  balanceEl.textContent = `Balance: ₹${balance}`;
  incomeEl.textContent = `Income: ₹${income}`;
  expenseEl.textContent = `Expense: ₹${expense}`;
}

// ===== CHART =====
const ctx = document.getElementById("expenseChart").getContext("2d");
let expenseChart;

function updateChart() {
  const categories = {};
  transactions.forEach(t => {
    if (t.amount < 0) {
      categories[t.category] = (categories[t.category] || 0) + Math.abs(t.amount);
    }
  });

  const labels = Object.keys(categories);
  const data = Object.values(categories);

  if (expenseChart) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4CAF50", "#9C27B0"],
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

// ===== INSIGHTS =====
const insightMsg = document.getElementById("insight-msg");

function updateInsights() {
  if (transactions.length === 0) {
    insightMsg.textContent = "No insights yet. Add some transactions!";
    return;
  }

  let income = 0, expense = 0;
  const categories = {};

  transactions.forEach(t => {
    if (t.amount > 0) {
      income += t.amount;
    } else {
      expense += Math.abs(t.amount);
      categories[t.category] = (categories[t.category] || 0) + Math.abs(t.amount);
    }
  });

  let msg = "";

  if (income > 0 && expense > income * 0.8) {
    msg = "⚠️ You spent over 80% of your income. Try cutting expenses!";
  }

  let maxCategory = null, maxValue = 0;
  for (let c in categories) {
    if (categories[c] > maxValue) {
      maxCategory = c;
      maxValue = categories[c];
    }
  }
  if (maxCategory && maxValue > expense * 0.5) {
    msg = `💡 Most of your spending is in "${maxCategory}". Try reducing it.`;
  }

  if (!msg && income > expense) {
    const savings = income - expense;
    msg = `✅ Good job! You saved ₹${savings}. Keep it up.`;
  }

  insightMsg.textContent = msg || "📊 Keep tracking your expenses!";
}

// ===== RENDER =====
function renderTransactions() {
  transactionList.innerHTML = "";
  transactions.forEach((t, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${t.category} - ${t.desc} : ₹${t.amount}</span>
      <button onclick="deleteTransaction(${index})">❌</button>
    `;
    transactionList.appendChild(li);
  });
  updateDashboard();
  updateChart();
  updateInsights();
}

// Add new transaction
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const desc = descInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;

  if (!desc || !amount) return;

  const transaction = { desc, amount, category };

  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  renderTransactions();

  descInput.value = "";
  amountInput.value = "";
  categoryInput.value = "other";
});

// Delete transaction
function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
}

// Initialize
renderTransactions();

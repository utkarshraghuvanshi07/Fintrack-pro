
// DOM ELEMENTS

const body = document.querySelector("body");

const sidebar = document.querySelector(".sidebar");

const navLinks = document.querySelectorAll(".nav-link");

const pages = document.querySelectorAll(".page");

// Transaction modal

const addButton = document.getElementById("Add");

const closeModalButton = document.getElementById("closeModal");

const modal = document.getElementById("Modal");

const form = document.getElementById("Form");

const typeButtons = document.querySelectorAll(".type-btn");

// Statistics

const statBalance = document.getElementById("statBalance");

const statIncome = document.getElementById("statIncome");

const statExpense = document.getElementById("statExpense");

const statCount = document.getElementById("statCount");

// Transaction table

const tableBody = document.getElementById("tableBody");

const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");

const filterType = document.getElementById("filterType");

// Preferences

const darkModeButton = document.getElementById("DarkMode");

const resetDataButton = document.getElementById("resetData");

// Profile

const profileForm = document.getElementById("profileForm");

const fullName = document.getElementById("fullName");

const currencySelect = document.getElementById("currency");

const currentCurrency = document.getElementById("currentCurrency");

const userNames = document.querySelectorAll(".userName");

// TRANSACTION STATE

const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let updateIndex = null;

// CURRENCY

const currencySymbols = {
  USD: "$",

  EUR: "€",

  GBP: "£",

  INR: "₹",

  JPY: "¥",
};

let selectedCurrency = localStorage.getItem("currency") || "USD";

function getCurrencySymbol() {
  return currencySymbols[selectedCurrency] || "$";
}

function formatCurrency(amount) {
  const symbol = getCurrencySymbol();

  return `${symbol}${Number(amount).toFixed(2)}`;
}

// LOCAL STORAGE

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// MODAL

function openModal() {
  modal.style.display = "flex";
}

function closeTransactionModal() {
  modal.style.display = "none";

  form.reset();

  updateIndex = null;

  // Reset transaction type

  typeButtons.forEach((button) => {
    button.classList.remove("active");
  });

  document.querySelector('.type-btn[value="expense"]').classList.add("active");
}

// Open modal

addButton.addEventListener("click", () => {
  openModal();
});

// Close modal

closeModalButton.addEventListener("click", () => {
  closeTransactionModal();
});

// Click outside modal

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeTransactionModal();
  }
});

// TRANSACTION TYPE

typeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    typeButtons.forEach((btn) => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// RENDER TRANSACTIONS

function renderTransactions() {
  tableBody.innerHTML = "";

  const searchTerm = searchInput.value.toLowerCase().trim();

  const selectedType = filterType.value;

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.description.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm);

    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    return matchesSearch && matchesType;
  });

  // Empty state

  if (filteredTransactions.length === 0) {
    emptyState.style.display = "block";

    if (transactions.length === 0) {
      emptyState.textContent = "No transactions yet. Add your first one.";
    } else {
      emptyState.textContent = "No transactions match your search.";
    }

    return;
  }

  emptyState.style.display = "none";

  // Create rows

  filteredTransactions.forEach((transaction) => {
    const originalIndex = transactions.indexOf(transaction);

    const row = document.createElement("tr");

    row.innerHTML = `

                <td>
                    ${transaction.date}
                </td>


                <td>
                    <strong>
                        ${transaction.description}
                    </strong>
                </td>


                <td>
                    <span class="category-badge">
                        ${transaction.category}
                    </span>
                </td>


                <td class="${
                  transaction.type === "income"
                    ? "amount-income"
                    : "amount-expense"
                }">

                    ${transaction.type === "income" ? "+" : "-"}

                    ${formatCurrency(transaction.amount)}

                </td>


                <td>

                    <div class="action-buttons">

                        <button
                            class="edit-btn"
                            data-index="${originalIndex}"
                            title="Edit transaction"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>


                        <button
                            class="delete-btn"
                            data-index="${originalIndex}"
                            title="Delete transaction"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                </td>

            `;

    tableBody.appendChild(row);
  });
}

// ADD / UPDATE TRANSACTION

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const activeType = document.querySelector(".type-btn.active").value;

  const description = document.getElementById("txDescription").value.trim();

  const amount = Number(document.getElementById("txAmount").value);

  const date = document.getElementById("txDate").value;

  const category = document.getElementById("txCategory").value;

  // Validation

  if (!description || !amount || amount <= 0 || !date || !category) {
    alert("Please enter valid transaction details.");

    return;
  }

  const transaction = {
    type: activeType,

    description,

    amount,

    date,

    category,
  };

  // Update

  if (updateIndex !== null) {
    transactions[updateIndex] = transaction;
  }

  // Add
  else {
    transactions.push(transaction);
  }

  saveTransactions();

  renderTransactions();

  updateStats();

  updateChart();

  closeTransactionModal();
});

// EDIT / DELETE

tableBody.addEventListener("click", (event) => {
  const editButton = event.target.closest(".edit-btn");

  const deleteButton = event.target.closest(".delete-btn");

  // EDIT

  if (editButton) {
    const index = Number(editButton.dataset.index);

    editTransaction(index);
  }

  // DELETE

  if (deleteButton) {
    const index = Number(deleteButton.dataset.index);

    deleteTransaction(index);
  }
});

// EDIT TRANSACTION

function editTransaction(index) {
  const transaction = transactions[index];

  updateIndex = index;

  openModal();

  // Transaction type

  typeButtons.forEach((button) => {
    button.classList.remove("active");
  });

  document
    .querySelector(`.type-btn[value="${transaction.type}"]`)
    .classList.add("active");

  // Form values

  document.getElementById("txDescription").value = transaction.description;

  document.getElementById("txAmount").value = transaction.amount;

  document.getElementById("txDate").value = transaction.date;

  document.getElementById("txCategory").value = transaction.category;
}

// DELETE TRANSACTION

function deleteTransaction(index) {
  const transaction = transactions[index];

  const confirmed = confirm(`Delete "${transaction.description}"?`);

  if (!confirmed) {
    return;
  }

  transactions.splice(index, 1);

  saveTransactions();

  renderTransactions();

  updateStats();

  updateChart();
}

// STATISTICS

function updateStats() {
  let income = 0;

  let expense = 0;

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
      income += amount;
    } else {
      expense += amount;
    }
  });

  const balance = income - expense;

  statIncome.textContent = formatCurrency(income);

  statExpense.textContent = `-${formatCurrency(expense)}`;

  statBalance.textContent = formatCurrency(balance);

  statCount.textContent = transactions.length;
}

// CHART

let chart = null;

function updateChart() {
  const dailyData = {};

  // Group transactions by date

  transactions.forEach((transaction) => {
    const date = transaction.date;

    const amount = Number(transaction.amount);

    if (!dailyData[date]) {
      dailyData[date] = {
        income: 0,

        expense: 0,
      };
    }

    if (transaction.type === "income") {
      dailyData[date].income += amount;
    } else {
      dailyData[date].expense += amount;
    }
  });

  // Sort dates

  const dates = Object.keys(dailyData).sort();

  // Latest 7 dates

  const visibleDates = dates.slice(-7);

  const labels = [];

  const income = [];

  const expense = [];

  visibleDates.forEach((date) => {
    labels.push(date);

    income.push(dailyData[date].income);

    expense.push(dailyData[date].expense);
  });

  // Destroy old chart

  if (chart) {
    chart.destroy();
  }

  const ctx = document.getElementById("cashFlowChart");

  chart = new Chart(ctx, {
    type: "bar",

    data: {
      labels,

      datasets: [
        {
          label: "Income",

          data: income,

          backgroundColor: "#1c9a52",

          borderRadius: 6,
        },

        {
          label: "Expense",

          data: expense,

          backgroundColor: "#d6423b",

          borderRadius: 6,
        },
      ],
    },

    options: {
      responsive: true,

      maintainAspectRatio: false,

      interaction: {
        mode: "index",

        intersect: false,
      },

      plugins: {
        legend: {
          position: "bottom",
        },

        tooltip: {
          callbacks: {
            label: function (context) {
              return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
            },
          },
        },
      },

      scales: {
        y: {
          beginAtZero: true,

          ticks: {
            callback: function (value) {
              return getCurrencySymbol() + value;
            },
          },
        },
      },
    },
  });
}

// SEARCH

searchInput.addEventListener("input", () => {
  renderTransactions();
});

// FILTER

filterType.addEventListener("change", () => {
  renderTransactions();
});

// PROFILE

const savedName = localStorage.getItem("userName");

if (savedName) {
  userNames.forEach((user) => {
    user.textContent = savedName;
  });

  fullName.value = savedName;
}

// LOAD CURRENCY

currencySelect.value = selectedCurrency;

currentCurrency.textContent = `${selectedCurrency} (${getCurrencySymbol()})`;

// SAVE PROFILE + CURRENCY

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = fullName.value.trim();

  if (!name) {
    alert("Please enter your name.");

    return;
  }

  // Update currency

  selectedCurrency = currencySelect.value;

  // Save name

  localStorage.setItem("userName", name);

  // Save currency

  localStorage.setItem("currency", selectedCurrency);

  // Update usernames

  userNames.forEach((user) => {
    user.textContent = name;
  });

  // Update preference display

  currentCurrency.textContent = `${selectedCurrency} (${getCurrencySymbol()})`;

  // Refresh UI

  updateStats();

  renderTransactions();

  updateChart();

  alert("Settings saved successfully.");
});

// NAVIGATION

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((button) => {
      button.classList.remove("active");
    });

    pages.forEach((page) => {
      page.classList.remove("active");
    });

    link.classList.add("active");

    const pageId = link.dataset.page;

    document.getElementById(pageId).classList.add("active");
  });
});

// DARK MODE

let darkMode = localStorage.getItem("darkMode") === "true";

function applyTheme() {
  if (darkMode) {
    body.classList.add("dark-mode");

    darkModeButton.innerHTML = `
            <i class="fa-solid fa-sun"></i>
            Light Mode
        `;
  } else {
    body.classList.remove("dark-mode");

    darkModeButton.innerHTML = `
            <i class="fa-solid fa-moon"></i>
            Dark Mode
        `;
  }
}

darkModeButton.addEventListener("click", () => {
  darkMode = !darkMode;

  localStorage.setItem("darkMode", darkMode);

  applyTheme();
});

applyTheme();

// RESET DATA

resetDataButton.addEventListener("click", () => {
  const confirmed = confirm(
    "Are you sure you want to delete all transactions?",
  );

  if (!confirmed) {
    return;
  }

  transactions.length = 0;

  localStorage.removeItem("transactions");

  renderTransactions();

  updateStats();

  updateChart();
});

// INITIAL APPLICATION LOAD

renderTransactions();

updateStats();

updateChart();

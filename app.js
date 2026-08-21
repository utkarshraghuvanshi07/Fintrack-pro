// DOM ELEMENTS

const body = document.querySelector("body");
const sidebar = document.querySelector(".sidebar");

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

const Add = document.getElementById("Add");
const closeform = document.getElementById("closeModal");
const Modal = document.getElementById("Modal");
const Form = document.getElementById("Form");

const buttons = document.querySelectorAll(".type-btn");

const statBalance = document.getElementById("statBalance");
const statIncome = document.getElementById("statIncome");
const statExpense = document.getElementById("statExpense");
const statCount = document.getElementById("statCount");

const tableBody = document.getElementById("tableBody");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const DarkMode = document.getElementById("DarkMode");
const resetData = document.getElementById("resetData");

const profileForm = document.getElementById("profileForm");
const fullName = document.getElementById("fullName");
const currency = document.getElementById("currency");
const userNames = document.querySelectorAll(".userName");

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

function formatAmount(amount) {
  return `${getCurrencySymbol()}${Number(amount).toFixed(2)}`;
}

// MODAL

Add.addEventListener("click", () => {
  Modal.style.display = "flex";
});

closeform.addEventListener("click", () => {
  Modal.style.display = "none";
});

// Close modal when clicking outside

Modal.addEventListener("click", (event) => {
  if (event.target === Modal) {
    Modal.style.display = "none";
  }
});

// TRANSACTION TYPE

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    buttons.forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// TRANSACTIONS

const transactions = JSON.parse(localStorage.getItem("transection")) || [];

let updateIndex = null;

// RENDER TRANSACTIONS

function ui() {
  tableBody.innerHTML = "";

  // Get search value
  const searchValue = searchInput.value.toLowerCase().trim();

  // Get selected filter
  const selectedFilter = filterType.value;

  // Filter transactions
  const filteredTransactions = transactions.filter(function (transaction) {
    const matchesSearch =
      transaction.description.toLowerCase().includes(searchValue) ||
      transaction.category.toLowerCase().includes(searchValue);

    const matchesType =
      selectedFilter === "all" || transaction.type === selectedFilter;

    return matchesSearch && matchesType;
  });

  // Empty state

  if (filteredTransactions.length === 0) {
    emptyState.style.display = "block";

    if (transactions.length === 0) {
      emptyState.innerHTML = "No transactions yet. Add your first one.";
    } else {
      emptyState.innerHTML = "No transactions match your search.";
    }

    return;
  } else {
    emptyState.style.display = "none";
  }

  // Render filtered transactions

  filteredTransactions.forEach(function (element) {
    const originalIndex = transactions.indexOf(element);

    const amountClass =
      element.type === "income" ? "amount-income" : "amount-expense";

    const amountPrefix = element.type === "income" ? "+" : "-";

    tableBody.innerHTML += `
            <tr>

                <td>${element.date}</td>

                <td>${element.description}</td>

                <td>${element.category}</td>

                <td class="${amountClass}">
                       ${amountPrefix}${formatAmount(element.amount)}
                </td>

                <td>

                    <button onclick="deletetranc(${originalIndex})">
                        Delete
                    </button>

                    <button onclick="update(${originalIndex})">
                        Update
                    </button>

                </td>

            </tr>
        `;
  });
}

// Initial render

ui();

// ADD / UPDATE TRANSACTION

Form.addEventListener("submit", function (event) {
  event.preventDefault();

  const activeButton = document.querySelector(".type-btn.active");

  const type = activeButton.value;

  const description = document.getElementById("txDescription").value;

  const amount = document.getElementById("txAmount").value;

  const date = document.getElementById("txDate").value;

  const category = document.getElementById("txCategory").value;

  const obj = {
    type: type,

    description: description,

    amount: Number(amount),

    date: date,

    category: category,
  };

  // UPDATE

  if (updateIndex !== null) {
    transactions[updateIndex] = obj;

    updateIndex = null;
  }

  // ADD
  else {
    transactions.push(obj);
  }

  // Save data

  localStorage.setItem("transection", JSON.stringify(transactions));

  // Update UI

  ui();

  updatestat();

  updateChart();

  // Reset form

  Form.reset();

  // Reset transaction type to expense

  buttons.forEach(function (btn) {
    btn.classList.remove("active");
  });

  document.querySelector('.type-btn[value="expense"]').classList.add("active");

  Modal.style.display = "none";
});

// UPDATE TRANSACTION

function update(index) {
  Modal.style.display = "flex";

  updateIndex = index;

  const transaction = transactions[index];

  // Set type

  document.querySelector(`.type-btn[value="${transaction.type}"]`).click();

  // Fill form

  document.getElementById("txDescription").value = transaction.description;

  document.getElementById("txAmount").value = transaction.amount;

  document.getElementById("txDate").value = transaction.date;

  document.getElementById("txCategory").value = transaction.category;
}

// DELETE TRANSACTION

function deletetranc(index) {
  transactions.splice(index, 1);

  localStorage.setItem("transection", JSON.stringify(transactions));

  ui();

  updatestat();

  updateChart();
}

// SEARCH

searchInput.addEventListener("input", function () {
  ui();
});

// FILTER

filterType.addEventListener("change", function () {
  ui();
});

// STATISTICS

function updatestat() {
  let income = 0;

  let expense = 0;

  const count = transactions.length;

  transactions.forEach(function (transaction) {
    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
      income += amount;
    } else {
      expense += amount;
    }
  });

  const balance = income - expense;

  // statIncome.innerHTML = `$${income.toFixed(2)}`;

  // statExpense.innerHTML = `-$${expense.toFixed(2)}`;

  // statBalance.innerHTML = `$${balance.toFixed(2)}`;

  statIncome.innerHTML = formatAmount(income);

  statExpense.innerHTML = `-${formatAmount(expense)}`;

  statBalance.innerHTML = formatAmount(balance);

  statCount.innerHTML = count;
}

// Initial statistics

updatestat();

// CHART

let chart;

function updateChart() {
  const labels = [];

  const income = [];

  const expense = [];

  transactions.forEach(function (transaction) {
    labels.push(transaction.date);

    if (transaction.type === "income") {
      income.push(Number(transaction.amount));

      expense.push(0);
    } else {
      income.push(0);

      expense.push(Number(transaction.amount));
    }
  });

  // Destroy old chart

  if (chart) {
    chart.destroy();
  }

  const ctx = document.getElementById("cashFlowChart");

  chart = new Chart(ctx, {
    type: "bar",

    data: {
      labels: labels,

      datasets: [
        {
          label: "Income",

          data: income,

          backgroundColor: "green",
        },

        {
          label: "Expense",

          data: expense,

          backgroundColor: "red",
        },
      ],
    },

    options: {
      responsive: true,

      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "top",
        },
      },

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Initial chart

updateChart();

// PROFILE

const savedName = localStorage.getItem("userName");

// Load saved currency

currency.value = selectedCurrency;

if (savedName) {
  userNames.forEach(function (name) {
    name.innerHTML = savedName;
  });

  fullName.value = savedName;
}

profileForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = fullName.value.trim();

  if (name === "") {
    return;
  }

  // Save name

  localStorage.setItem("userName", name);

  // Save currency

  selectedCurrency = currency.value;

  localStorage.setItem("currency", selectedCurrency);

  // Update username

  userNames.forEach(function (user) {
    user.innerHTML = name;
  });

  // Update dashboard

  ui();

  updatestat();
});

// NAVIGATION

navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.forEach(function (btn) {
      btn.classList.remove("active");
    });

    pages.forEach(function (page) {
      page.style.display = "none";
    });

    link.classList.add("active");

    document.getElementById(link.dataset.page).style.display = "block";
  });
});

// DARK MODE

DarkMode.addEventListener("click", function () {
  body.style.backgroundColor = "#412D15";

  sidebar.style.backgroundColor = "#1F150C";
});

// RESET DATA

resetData.addEventListener("click", function () {
  const confirmReset = confirm("Are you sure you want to reset all data?");

  if (!confirmReset) {
    return;
  }

  transactions.length = 0;

  localStorage.removeItem("transection");

  ui();

  updateChart();

  updatestat();
});

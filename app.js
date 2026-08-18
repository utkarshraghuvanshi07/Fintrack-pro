
// DOM ELEMENTS

const body = document.querySelector("body");
const sidebar = document.querySelector(".sidebar");

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

const addButton = document.getElementById("Add");
const closeModal = document.getElementById("closeModal");
const modal = document.getElementById("Modal");
const form = document.getElementById("Form");

const typeButtons = document.querySelectorAll(".type-btn");

const statBalance = document.getElementById("statBalance");
const statIncome = document.getElementById("statIncome");
const statExpense = document.getElementById("statExpense");
const statCount = document.getElementById("statCount");

const tableBody = document.getElementById("tableBody");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const darkModeButton = document.getElementById("DarkMode");
const resetDataButton = document.getElementById("resetData");

const profileForm = document.getElementById("profileForm");
const fullName = document.getElementById("fullName");
const userNames = document.querySelectorAll(".userName");


// TRANSACTION STATE

const transactions =
    JSON.parse(localStorage.getItem("transactions")) || [];

let updateIndex = null;


// LOCAL STORAGE

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// MODAL

function openModal() {
    modal.style.display = "flex";
}

function closeTransactionModal() {
    modal.style.display = "none";
    form.reset();

    updateIndex = null;

    // Reset transaction type to expense
    typeButtons.forEach((button) => {
        button.classList.remove("active");
    });

    document
        .querySelector('.type-btn[value="expense"]')
        .classList.add("active");
}

addButton.addEventListener("click", () => {
    openModal();
});

closeModal.addEventListener("click", () => {
    closeTransactionModal();
});


// Close modal when clicking outside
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


// FORMAT CURRENCY

function formatCurrency(amount) {
    return `$${Number(amount).toFixed(2)}`;
}


// RENDER TRANSACTIONS

function renderTransactions() {

    tableBody.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter((transaction) => {

        const matchesSearch =
            transaction.description
                .toLowerCase()
                .includes(searchTerm) ||

            transaction.category
                .toLowerCase()
                .includes(searchTerm);

        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        return matchesSearch && matchesType;
    });


    // Empty state
    if (filteredTransactions.length === 0) {

        emptyState.style.display = "block";

        if (transactions.length === 0) {
            emptyState.textContent =
                "No transactions yet. Add your first one.";
        } else {
            emptyState.textContent =
                "No transactions match your search.";
        }

        return;
    }

    emptyState.style.display = "none";


    filteredTransactions.forEach((transaction) => {

        const originalIndex =
            transactions.indexOf(transaction);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${transaction.date}</td>

            <td>
                <strong>${transaction.description}</strong>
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

                ${
                    transaction.type === "income"
                        ? "+"
                        : "-"
                }${formatCurrency(transaction.amount)}

            </td>

            <td class="action-buttons">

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

            </td>
        `;

        tableBody.appendChild(row);
    });
}


// ADD / UPDATE TRANSACTION

form.addEventListener("submit", (event) => {

    event.preventDefault();

    const activeType =
        document.querySelector(".type-btn.active").value;

    const description =
        document.getElementById("txDescription").value.trim();

    const amount =
        Number(document.getElementById("txAmount").value);

    const date =
        document.getElementById("txDate").value;

    const category =
        document.getElementById("txCategory").value;


    // Basic validation
    if (
        !description ||
        !amount ||
        amount <= 0 ||
        !date ||
        !category
    ) {
        alert("Please enter valid transaction details.");
        return;
    }


    const transaction = {
        type: activeType,
        description,
        amount,
        date,
        category
    };


    // Update existing transaction
    if (updateIndex !== null) {

        transactions[updateIndex] = transaction;

    }

    // Add new transaction
    else {

        transactions.push(transaction);

    }


    saveTransactions();

    renderTransactions();
    updateStats();
    updateChart();

    closeTransactionModal();
});


// EDIT / DELETE TRANSACTION

tableBody.addEventListener("click", (event) => {

    const editButton =
        event.target.closest(".edit-btn");

    const deleteButton =
        event.target.closest(".delete-btn");


    // EDIT
    if (editButton) {

        const index =
            Number(editButton.dataset.index);

        editTransaction(index);
    }


    // DELETE
    if (deleteButton) {

        const index =
            Number(deleteButton.dataset.index);

        deleteTransaction(index);
    }

});


function editTransaction(index) {

    const transaction = transactions[index];

    updateIndex = index;

    openModal();


    // Set transaction type
    typeButtons.forEach((button) => {
        button.classList.remove("active");
    });

    document
        .querySelector(
            `.type-btn[value="${transaction.type}"]`
        )
        .classList.add("active");


    // Fill form
    document.getElementById("txDescription").value =
        transaction.description;

    document.getElementById("txAmount").value =
        transaction.amount;

    document.getElementById("txDate").value =
        transaction.date;

    document.getElementById("txCategory").value =
        transaction.category;
}


function deleteTransaction(index) {

    const transaction = transactions[index];

    const confirmed = confirm(
        `Delete "${transaction.description}"?`
    );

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

        const amount =
            Number(transaction.amount);

        if (transaction.type === "income") {
            income += amount;
        } else {
            expense += amount;
        }
    });


    const balance = income - expense;


    statIncome.textContent =
        formatCurrency(income);

    statExpense.textContent =
        `-${formatCurrency(expense)}`;

    statBalance.textContent =
        formatCurrency(balance);

    statCount.textContent =
        transactions.length;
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
                expense: 0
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


    // Show only latest 7 dates
    const visibleDates = dates.slice(-7);


    const labels = [];
    const income = [];
    const expense = [];


    visibleDates.forEach((date) => {

        labels.push(date);

        income.push(
            dailyData[date].income
        );

        expense.push(
            dailyData[date].expense
        );
    });


    // Destroy previous chart
    if (chart) {
        chart.destroy();
    }


    const ctx =
        document.getElementById("cashFlowChart");


    chart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Income",
                    data: income,
                    backgroundColor: "#1c9a52",
                    borderRadius: 6
                },

                {
                    label: "Expense",
                    data: expense,
                    backgroundColor: "#d6423b",
                    borderRadius: 6
                }

            ]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {
                mode: "index",
                intersect: false
            },

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return `${context.dataset.label}: $${context.raw.toFixed(2)}`;

                        }

                    }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {
                            return "$" + value;
                        }

                    }

                }

            }

        }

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

const savedName =
    localStorage.getItem("userName");

if (savedName) {

    userNames.forEach((user) => {
        user.textContent = savedName;
    });

    fullName.value = savedName;
}


profileForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name =
        fullName.value.trim();

    if (!name) {
        alert("Please enter your name.");
        return;
    }


    localStorage.setItem(
        "userName",
        name
    );


    userNames.forEach((user) => {
        user.textContent = name;
    });


    alert("Profile updated successfully.");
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


        const pageId =
            link.dataset.page;

        document
            .getElementById(pageId)
            .classList.add("active");

    });

});


// DARK MODE

// Temporary implementation.
// Full dark mode will come in Commit 7.

darkModeButton.addEventListener("click", () => {

    body.style.backgroundColor = "#412D15";

    sidebar.style.backgroundColor = "#1F150C";

});


// RESET DATA

resetDataButton.addEventListener("click", () => {

    const confirmed = confirm(
        "Are you sure you want to delete all transactions?"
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


renderTransactions();
updateStats();
updateChart();
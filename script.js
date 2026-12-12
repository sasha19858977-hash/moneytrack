const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionList = document.getElementById("transactionList");

let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("moneyTrackTransactions")) || [];
} catch {
    transactions = [];
}

function saveTransactions() {
    localStorage.setItem(
        "moneyTrackTransactions",
        JSON.stringify(transactions)
    );
}

function formatMoney(amount) {
    return amount.toLocaleString("uk-UA", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " ₴";
}

function updateDashboard() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(income);
    expenseElement.textContent = formatMoney(expense);
}

function renderTransactions() {
    transactionList.replaceChildren();

    if (transactions.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Операцій поки немає.";
        transactionList.appendChild(message);
        return;
    }

    transactions.forEach(item => {
        const transaction = document.createElement("div");
        transaction.className = "transaction-item";

        const info = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent = `${item.category} • ${item.date}`;

        info.append(title, details);

        const amount = document.createElement("strong");
        amount.className = item.type === "income" ? "positive" : "negative";

        const sign = item.type === "income" ? "+" : "−";
        amount.textContent = sign + formatMoney(item.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Видалити";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            transactions = transactions.filter(
                transaction => transaction.id !== item.id
            );

            saveTransactions();
            updateApp();
        });

        transaction.append(info, amount, deleteButton);
        transactionList.appendChild(transaction);
    });
}

let expenseChart = null;

function updateAnalytics() {
    const categories = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {
            categories[item.category] =
                (categories[item.category] || 0) + item.amount;
        });

    const canvas = document.getElementById("expenseChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels.length ? labels : ["Витрат поки немає"],
            datasets: [{
                data: values.length ? values : [1],
                backgroundColor: [
                    "#8b5cf6",
                    "#06b6d4",
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444",
                    "#ec4899"
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#ffffff"
                    }
                }
            }
        }
    });
}

function updateApp() {
    updateDashboard();
    renderTransactions();
    updateAnalytics();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Введіть назву операції та суму більшу за 0.");
        return;
    }

    const transaction = {
        id: crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),
        description,
        amount,
        type,
        category,
        date: new Date().toLocaleDateString("uk-UA")
    };

    transactions.unshift(transaction);

    saveTransactions();
    updateApp();

    form.reset();
});

updateApp();
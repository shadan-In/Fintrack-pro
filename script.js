

// ==========================================
// AUTH PAGES
// ==========================================

const authPage = document.getElementById("authPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginBox = document.getElementById("loginBox");
const registerBox = document.getElementById("registerBox");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

// ==========================================
// FORMS
// ==========================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const transactionForm = document.getElementById("transactionForm");

// ==========================================
// LOGIN INPUTS
// ==========================================

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

// ==========================================
// REGISTER INPUTS
// ==========================================

const registerName = document.getElementById("registerName");
const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");
const confirmPassword = document.getElementById("confirmPassword");

// ==========================================
// DASHBOARD
// ==========================================

const welcomeUser = document.getElementById("welcomeUser");
const logoutBtn = document.getElementById("logoutBtn");

// Cards

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionCountElement =
document.getElementById("transactionCount");

// Table

const transactionBody =
document.getElementById("transactionBody");

// Search

const searchInput =
document.getElementById("searchInput");

const typeFilter =
document.getElementById("typeFilter");

// ==========================================
// MODAL
// ==========================================

const transactionModal =
document.getElementById("transactionModal");

const addTransactionBtn =
document.getElementById("addTransactionBtn");

const closeModalBtn =
document.getElementById("closeModal");

// ==========================================
// TRANSACTION INPUTS
// ==========================================

const typeInput =
document.getElementById("type");

const descriptionInput =
document.getElementById("description");

const amountInput =
document.getElementById("amount");

const categoryInput =
document.getElementById("category");

const dateInput =
document.getElementById("date");

// ==========================================
// SETTINGS
// ==========================================

const currencySelect =
document.getElementById("currency");

const darkModeToggle =
document.getElementById("darkModeToggle");

const saveSettingsBtn =
document.getElementById("saveSettingsBtn");

// ==========================================
// TOAST
// ==========================================

const toast =
document.getElementById("toast");

// ==========================================
// STORAGE KEYS
// ==========================================

const USERS_KEY = "users";

const SESSION_KEY = "loggedUser";

const SETTINGS_KEY = "settings";

// ==========================================
// APP DATA
// ==========================================

let users =
JSON.parse(localStorage.getItem(USERS_KEY)) || [];

let currentUser =
JSON.parse(localStorage.getItem(SESSION_KEY));

let transactions = [];

let currentCurrency = "USD";

let editTransactionId = null;

let chart = null;

// ==========================================
// TOAST
// ==========================================

function showToast(message,color="#16a34a"){

    toast.textContent = message;

    toast.style.background = color;

    toast.classList.add("show");

    setTimeout(function(){

        toast.classList.remove("show");

    },3000);

}

// ==========================================
// LOGIN / REGISTER SWITCH
// ==========================================

showRegister.addEventListener("click",function(e){

    e.preventDefault();

    loginBox.classList.add("hidden");

    registerBox.classList.remove("hidden");

});

showLogin.addEventListener("click",function(e){

    e.preventDefault();

    registerBox.classList.add("hidden");

    loginBox.classList.remove("hidden");

});

// ==========================================
// REGISTER
// ==========================================

registerForm.addEventListener("submit", registerUser);

function registerUser(event){

    event.preventDefault();

    const name = registerName.value.trim();

    const email = registerEmail.value.trim().toLowerCase();

    const password = registerPassword.value.trim();

    const confirm = confirmPassword.value.trim();

    if(!name || !email || !password || !confirm){

        showToast("Please fill all fields","#ef4444");

        return;

    }

    if(password !== confirm){

        showToast("Passwords do not match","#ef4444");

        return;

    }

    const existingUser = users.find(function(user){

        return user.email === email;

    });

    if(existingUser){

        showToast("Email already exists","#ef4444");

        return;

    }

    const newUser = {

        id: Date.now(),

        name,

        email,

        password

    };

    users.push(newUser);

    localStorage.setItem(

        USERS_KEY,

        JSON.stringify(users)

    );

    registerForm.reset();

    showToast("Registration Successful");

    registerBox.classList.add("hidden");

    loginBox.classList.remove("hidden");

}

// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener("submit", loginUser);

function loginUser(event){

    event.preventDefault();

    const email = loginEmail.value.trim().toLowerCase();

    const password = loginPassword.value.trim();

    const user = users.find(function(user){

        return (

            user.email === email &&

            user.password === password

        );

    });

    if(!user){

        showToast("Invalid Email or Password","#ef4444");

        return;

    }

    currentUser = user;

    localStorage.setItem(

        SESSION_KEY,

        JSON.stringify(currentUser)

    );

    openDashboard();

    showToast("Welcome " + currentUser.name);

}

// ==========================================
// OPEN DASHBOARD
// ==========================================

function openDashboard(){

    authPage.classList.add("hidden");

    dashboardPage.classList.remove("hidden");

    welcomeUser.textContent =

        "Welcome, " + currentUser.name;

    loadTransactions();

    updateDashboard();

    renderTransactions(transactions);

    renderChart();

    const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    if(savedSettings.darkMode){
        document.body.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
    }

}

// ==========================================
// LOGOUT
// ==========================================



function logoutUser(){

    localStorage.removeItem(SESSION_KEY);

    currentUser = null;
    

    authPage.classList.remove("hidden");

    dashboardPage.classList.add("hidden");

    loginForm.reset();

    showToast("Logged Out");

   
    document.body.classList.remove("dark");
    

}

logoutBtn.addEventListener("click", logoutUser);

// ==========================================
// CHECK LOGIN
// ==========================================

function checkLogin(){

    if(currentUser){

        openDashboard();

    }else{

        authPage.classList.remove("hidden");

        dashboardPage.classList.add("hidden");
        document.body.classList.remove("dark");
    }

}

// ==========================================
// USER TRANSACTIONS
// ==========================================

function loadTransactions(){

    if(!currentUser) return;

    const savedTransactions = localStorage.getItem(

        "transactions_" + currentUser.id

    );

    if(savedTransactions){

        transactions = JSON.parse(savedTransactions);

    }else{

        transactions = [];

    }

}

function saveTransactions(){

    if(!currentUser) return;

    localStorage.setItem(

        "transactions_" + currentUser.id,

        JSON.stringify(transactions)

    );

}

// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard(){

    let totalIncome = 0;

    let totalExpense = 0;

    transactions.forEach(function(transaction){

        if(transaction.type === "income"){

            totalIncome += transaction.amount;

        }else{

            totalExpense += transaction.amount;

        }

    });

    const balance = totalIncome - totalExpense;

    balanceElement.textContent =
        currentCurrency + " " + balance.toFixed(2);

    incomeElement.textContent =
        currentCurrency + " " + totalIncome.toFixed(2);

    expenseElement.textContent =
        currentCurrency + " " + totalExpense.toFixed(2);

    transactionCountElement.textContent =
        transactions.length;

}

// ==========================================
// RENDER TRANSACTIONS
// ==========================================

function renderTransactions(transactionList){

    transactionBody.innerHTML = "";

    transactionList.forEach(function(transaction){

        const row = document.createElement("tr");

        const amount = transaction.type === "income"

        ? `<span class="income">+${currentCurrency} ${transaction.amount}</span>`

        : `<span class="expense">-${currentCurrency} ${transaction.amount}</span>`;

        row.innerHTML = `

            <td>${transaction.date}</td>

            <td>${transaction.description}</td>

            <td>${transaction.category}</td>

            <td>${amount}</td>

            <td>

                <button
                    class="edit-btn"
                    onclick="editTransaction(${transaction.id})">

                    Edit

                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${transaction.id})">

                    Delete

                </button>

            </td>

        `;

        transactionBody.appendChild(row);

    });

}

// ==========================================
// OPEN MODAL
// ==========================================

function openModal(){

    transactionModal.classList.remove("hidden");

}

// ==========================================
// CLOSE MODAL
// ==========================================

function closeModal(){

    transactionModal.classList.add("hidden");

    transactionForm.reset();

    editTransactionId = null;

}

addTransactionBtn.addEventListener(

    "click",

    openModal

);

closeModalBtn.addEventListener(

    "click",

    closeModal

);

// ==========================================
// SAVE TRANSACTION
// ==========================================

transactionForm.addEventListener(

    "submit",

    saveTransaction

);

function saveTransaction(event){

    event.preventDefault();

    const type = typeInput.value;

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const category = categoryInput.value;

    const date = dateInput.value;

    if(

        !type ||

        !description ||

        !amount ||

        !category ||

        !date

    ){

        showToast(

            "Please fill all fields",

            "#ef4444"

        );

        return;

    }

    if(editTransactionId){

        const transaction = transactions.find(function(item){

            return item.id === editTransactionId;

        });

        transaction.type = type;

        transaction.description = description;

        transaction.amount = amount;

        transaction.category = category;

        transaction.date = date;

        showToast("Transaction Updated");

    }else{

        const newTransaction = {

            id: Date.now(),

            type,

            description,

            amount,

            category,

            date

        };

        transactions.push(newTransaction);

        showToast("Transaction Added");

    }

    saveTransactions();

    updateDashboard();

    renderTransactions(transactions);

    renderChart();

    closeModal();

}

// ==========================================
// EDIT TRANSACTION
// ==========================================

function editTransaction(id){

    const transaction = transactions.find(function(item){

        return item.id === id;

    });

    if(!transaction){

        return;

    }

    editTransactionId = id;

    typeInput.value = transaction.type;

    descriptionInput.value = transaction.description;

    amountInput.value = transaction.amount;

    categoryInput.value = transaction.category;

    dateInput.value = transaction.date;

    openModal();

}

// ==========================================
// DELETE TRANSACTION
// ==========================================

function deleteTransaction(id){

    const answer = confirm(

        "Are you sure you want to delete this transaction?"

    );

    if(!answer){

        return;

    }

    transactions = transactions.filter(function(transaction){

        return transaction.id !== id;

    });

    saveTransactions();

    updateDashboard();

    renderTransactions(transactions);

    renderChart();

    showToast("Transaction Deleted");

}

// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener(

    "input",

    searchTransactions

);

function searchTransactions(){

    const searchText =

    searchInput.value.toLowerCase();

    const type = typeFilter.value;

    let filteredTransactions = transactions.filter(function(transaction){

        const matchSearch =

        transaction.description

        .toLowerCase()

        .includes(searchText)

        ||

        transaction.category

        .toLowerCase()

        .includes(searchText);

        const matchType =

        type === "all"

        ||

        transaction.type === type;

        return matchSearch && matchType;

    });

    renderTransactions(filteredTransactions);

}

// ==========================================
// FILTER
// ==========================================

typeFilter.addEventListener(

    "change",

    searchTransactions

);

// ==========================================
// RESET ALL DATA
// ==========================================

const resetBtn = document.getElementById("resetBtn");

resetBtn.addEventListener(

    "click",

    function(){

        const answer = confirm(

            "Delete all transactions?"

        );

        if(!answer){

            return;

        }

        transactions = [];

        saveTransactions();

        updateDashboard();

        renderTransactions(transactions);

        renderChart();

        showToast("All Transactions Deleted");

    }

);

// ==========================================
// CHART.JS
// ==========================================

function renderChart(){

    const canvas = document.getElementById("cashFlowChart");

    if(!canvas) return;

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction){

        if(transaction.type === "income"){

            totalIncome += transaction.amount;

        }else{

            totalExpense += transaction.amount;

        }

    });

    if(chart){

        chart.destroy();

    }

    chart = new Chart(canvas,{

        type:"doughnut",

        data:{

            labels:["Income","Expense"],

            datasets:[{

                data:[totalIncome,totalExpense],

                backgroundColor:[

                    "#16a34a",

                    "#ef4444"

                ],

                borderWidth:0

            }]

        },

        options:{

            responsive:true,

            maintainAspectRatio:false,

            plugins:{

                legend:{

                    position:"bottom"

                }

            }

        }

    });

}

// ==========================================
// SETTINGS
// ==========================================

function loadSettings(){

    const savedSettings = JSON.parse(

        localStorage.getItem(SETTINGS_KEY)

    );

    if(!savedSettings){

        return;

    }

    currentCurrency =

        savedSettings.currency || "USD";

    currencySelect.value =

        currentCurrency;

    darkModeToggle.checked =

        savedSettings.darkMode || false;

    if(savedSettings.darkMode){

        document.body.classList.add("dark");

    }

}

function saveSettings(){

    const settings={

        currency:currencySelect.value,

        darkMode:darkModeToggle.checked

    };

    currentCurrency=settings.currency;

    localStorage.setItem(

        SETTINGS_KEY,

        JSON.stringify(settings)

    );

    if(settings.darkMode){

        document.body.classList.add("dark");

    }else{

        document.body.classList.remove("dark");

    }

    updateDashboard();

    renderTransactions(transactions);

    showToast("Settings Saved");

}

saveSettingsBtn.addEventListener(

    "click",

    saveSettings

);

// ==========================================
// DARK MODE
// ==========================================

darkModeToggle.addEventListener(

    "change",

    function(){

        saveSettings();

    }

);

// ==========================================
// CURRENCY
// ==========================================

currencySelect.addEventListener(

    "change",

    function(){

        saveSettings();

    }

);

// ==========================================
// SETTINGS PAGE NAVIGATION
// ==========================================

const dashboardSection = document.getElementById("dashboardSection");
const settingsPage = document.getElementById("settingsPage");

const dashboardLink = document.getElementById("dashboardLink");
const settingsLink = document.getElementById("settingsLink");

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Dashboard

dashboardLink.addEventListener("click", function (event) {

    event.preventDefault();

    dashboardSection.classList.remove("hidden");

    settingsPage.classList.add("hidden");

    dashboardLink.classList.add("active");

    settingsLink.classList.remove("active");

});

// Settings

settingsLink.addEventListener("click", function (event) {

    event.preventDefault();

    dashboardSection.classList.add("hidden");

    settingsPage.classList.remove("hidden");

    dashboardLink.classList.remove("active");

    settingsLink.classList.add("active");

    loadProfile();

});

// ==========================================
// PROFILE
// ==========================================

function loadProfile(){

    if(!currentUser) return;

    profileName.value = currentUser.name;

    profileEmail.value = currentUser.email;

}

saveSettingsBtn.addEventListener("click",function(){

    if(!currentUser) return;

    currentUser.name = profileName.value;

    currentUser.email = profileEmail.value;

    // Update user array

    users = users.map(function(user){

        if(user.id === currentUser.id){

            return currentUser;

        }

        return user;

    });

    localStorage.setItem(

        USERS_KEY,

        JSON.stringify(users)

    );

    localStorage.setItem(

        SESSION_KEY,

        JSON.stringify(currentUser)

    );

    welcomeUser.textContent =

    "Welcome, " + currentUser.name;

});

// ==========================================
// CLOSE MODAL ON OUTSIDE CLICK
// ==========================================

window.addEventListener("click",function(event){

    if(event.target === transactionModal){

        closeModal();

    }

});

// ==========================================
// ESC KEY CLOSE MODAL
// ==========================================

document.addEventListener("keydown",function(event){

    if(event.key === "Escape"){

        closeModal();

    }

});

// ==========================================
// DEFAULT DATE
// ==========================================

if(dateInput){

    dateInput.valueAsDate = new Date();

}

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp(){

    checkLogin();

    loadSettings();

    if(currentUser){

        loadTransactions();

        loadProfile();

        updateDashboard();

        renderTransactions(transactions);

        renderChart();

    }

}

// ==========================================
// START APPLICATION
// ==========================================

initializeApp();
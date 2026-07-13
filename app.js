const body = document.querySelector("body");
const sidebar = document.querySelector(".sidebar");
const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

const Add = document.getElementById("Add");
const closeform = document.getElementById("closeModal");
const Modal = document.getElementById("Modal");
const Form = document.getElementById("Form");
Form.style.display = "flex";
const buttons = document.querySelectorAll(".type-btn ");

const statBalance = document.getElementById("statBalance");
const statIncome = document.getElementById("statIncome");
const statExpense = document.getElementById("statExpense");
const statCount = document.getElementById("statCount");

const tableBody = document.getElementById("tableBody");

const DarkMode = document.getElementById("DarkMode");
const resetData = document.getElementById("resetData");
const profileForm = document.getElementById("profileForm");
const fullName = document.getElementById("fullName");
const userNames = document.querySelectorAll(".userName");

Add.addEventListener("click", () => {
  Modal.style.display = "flex";
});


let updateIndex = null;
let type = "";

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    buttons.forEach(function (btn) {
      btn.classList.remove("active");
    });
    button.classList.add("active");
  });
});

const transactions = JSON.parse(localStorage.getItem("transection")) || [];

let ui = () => {
  tableBody.innerHTML = "";
  transactions.forEach((element, index) => {
    tableBody.innerHTML += `
        <tr>
                                    <td>${element.date}</td>
                                    <td>${element.description}</td>
                                    <td>${element.category}</td>
                                    <td>${element.amount}</td>
                                    <td><button onclick="deletetranc(${index})">delete</button><button onclick="update(${index})">update</button></td>
                                   </tr>
                                   `;
  });
};
ui();
Form.addEventListener("submit", (event) => {
  event.preventDefault();

  let type = document.querySelector(".type-btn.active").value;
  let description = event.target[2].value;
  let amount = event.target[3].value;
  let date = event.target[4].value;
  let category = event.target[5].value;

  let obj = {
    type,
    description,
    amount,
    date,
    category,
  };


if(updateIndex !== null){
     transactions[updateIndex] = obj;
     updateIndex = null;
     localStorage.setItem("transection", JSON.stringify(transactions));
  } else{
     transactions.push(obj);
     localStorage.setItem("transection", JSON.stringify(transactions));
  }


 
ui();
updatestat();
updateChart();
  Form.reset();
  Modal.style.display = "none";

});


let update = (index) => {

    Modal.style.display = "flex";
    updateIndex = index;

    document.querySelector(`.type-btn[value="${transactions[index].type}"]`).click();

    Form[2].value = transactions[index].description;
    Form[3].value = transactions[index].amount;
    Form[4].value = transactions[index].date;
    Form[5].value = transactions[index].category;
}

let deletetranc = (index)=>{
  transactions.splice(index,1);
  localStorage.setItem('transection', JSON.stringify(transactions));
  ui();
  updatestat();
  updateChart();
}


let updatestat = () => {

    let income = 0;
    let expense = 0;
    let count = transactions.length;
    transactions.forEach(function(transaction) {

        let amount = Number(transaction.amount);

        if (transaction.type === "income") {
            income += amount;
        } else {
            expense += amount;
        }

    });

    let balance = income - expense;

    statIncome.innerHTML =  `$${income}`;
    statExpense.innerHTML = `-$${expense}`;
    statBalance.innerHTML = `$${balance}`
    statCount.innerHTML = count;
}
updatestat();

let chart;
function updateChart() {

    const labels = [];
    const income = [];
    const expense = [];

    transactions.forEach(function(transaction){

        labels.push(transaction.date);

        if(transaction.type === "income"){
            income.push(Number(transaction.amount));
            expense.push(0);
        }else{
            income.push(0);
            expense.push(Number(transaction.amount));
        }

    });

    if(chart){
        chart.destroy();
    }

    const ctx = document.getElementById("cashFlowChart");

    chart = new Chart(ctx,{
        type:"bar",

        data:{
            labels:labels,

            datasets:[
                {
                    label:"Income",
                    data:income,
                    backgroundColor:"green"
                },

                {
                    label:"Expense",
                    data:expense,
                    backgroundColor:"red"
                }
            ]
        }
    });

}

updateChart();

let savedName = localStorage.getItem("userName");

if (savedName) {
    userNames.forEach(function(name) {
        name.innerHTML = savedName;
    });

    fullName.value = savedName;
}

profileForm.addEventListener("submit", function(event) {

    event.preventDefault();

    let name = fullName.value;

    localStorage.setItem("userName", name);

    userNames.forEach(function(user) {
        user.innerHTML = name;
    });

});

navLinks.forEach(function(link){

    link.addEventListener("click", function(){

        navLinks.forEach(function(btn){
            btn.classList.remove("active");
        });

        pages.forEach(function(page){
            page.style.display = "none";
        });

        link.classList.add("active");

        document.getElementById(link.dataset.page).style.display = "block";

    });

});

DarkMode.addEventListener("click",()=>{
   body.style.backgroundColor ="#412D15"
   sidebar.style.backgroundColor="#1F150C"
//    statdiv.style.backgroundColor="#E1DCC9"
})

resetData.addEventListener("click",()=>{
    transactions.length =0;
    localStorage.removeItem("transection");

    ui();
    updateChart();
    updatestat();
})

closeform.addEventListener("click", ()=>{
    Modal.style.display="none";
})

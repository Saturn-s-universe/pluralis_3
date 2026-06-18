const username = "<USERNAME>";
console.log("script journal chargé");

/* TITLES */

const welcomeText = document.querySelector("#welcome-text");
const champsTitle = document.querySelector("#champs-title");
const foldersTitle = document.querySelector("#folders-title");
const friendsTitle = document.querySelector("#friends-title");
const journalTitle = document.querySelector("#journal-title");
const membersTitle = document.querySelector("#members-title");
const settingsTitle = document.querySelector("#settings-title")

if (welcomeText) {
    welcomeText.textContent = `Bienvenue ${username} !`;
}
if (champsTitle) {
    champsTitle.textContent = `Champs personnalisés de ${username}`;
}
if (foldersTitle) {
    foldersTitle.textContent = `Dossiers de ${username}`;
}
if (friendsTitle) {
    friendsTitle.textContent = `Amis de ${username}`;
}
if (journalTitle) {
    journalTitle.textContent = `Journal de ${username}`;
}
if (membersTitle) {
    membersTitle.textContent = `Alters de ${username}`;
}
if (settingsTitle) {
    settingsTitle.textContent = `Parmètres du compte de ${username}`;
}

/* SIDEBAR */

const menuBtn = document.querySelector("#menuBtn");
const sidebar = document.querySelector("#sidebar");
const overlay = document.querySelector("#overlay");
const closeMenu = document.querySelector("#closeMenu");

menuBtn.addEventListener("click", () => {
    sidebar.classList.add("open");
    overlay.classList.add("active");
});

closeMenu.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
});

overlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
});

/* CALENDAR */

const monthLabel = document.querySelector("#monthLabel");
const calendarGrid = document.querySelector("#calendarGrid");
const prevBtn = document.querySelector("#prevMonth");
const nextBtn = document.querySelector("#nextMonth");

let currentDate = new Date();

function renderCalendar(date) {
    calendarGrid.innerHTML = "";

    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthNames = [
        "Janvier","Février","Mars","Avril","Mai","Juin",
        "Juillet","Août","Septembre","Octobre","Novembre","Décembre"
    ];

    monthLabel.textContent = `${monthNames[month]} ${year}`;

    // espaces vides avant le 1er jour
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendarGrid.appendChild(empty);
    }

    // jours du mois
    for (let day = 1; day <= daysInMonth; day++) {

    const dayDiv = document.createElement("div");
    dayDiv.classList.add("day");
    dayDiv.textContent = day;

    dayDiv.addEventListener("click", () => {
        openModal(day, month, year);
    });

    calendarGrid.appendChild(dayDiv);
    }
}

prevBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
});

nextBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
});

renderCalendar(currentDate);

/* DAY MODAL */

const modal = document.querySelector("#dayModal");
const closeModal = document.querySelector("#closeModal");
const modalDate = document.querySelector("#modalDate");

function openModal(day, month, year) {
    modal.classList.add("active");
    modalDate.textContent = `${day}/${month + 1}/${year}`;
}

function closeDayModal() {
    modal.classList.remove("active");
}

closeModal.addEventListener("click", closeDayModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeDayModal();
    }
});

/* HUMEUR */

const feelingInput = document.querySelector("#feelingInput");
const addFeelingBtn = document.querySelector("#addFeeling");
const feelingList = document.querySelector("#feelingList");

function addFeeling() {
    const value = feelingInput.value.trim();
     if (!value) return;

    const li = document.createElement("li");

    li.innerHTML = `
        <span>${value}</span>
        <button class="delete">✕</button>
    `;

    li.querySelector(".delete").addEventListener("click", () => {
        li.remove();
    });

    feelingList.appendChild(li);

    feelingInput.value = "";
}

addFeelingBtn.addEventListener("click", addFeeling);

feelingInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addFeeling();
});

/* RENDEZ-VOUS */

const rdvInput = document.querySelector("#rdvInput");
const addRdvBtn = document.querySelector("#addRdv");
const rdvList = document.querySelector("#rdvList");

function addRdv() {
    const value = rdvInput.value.trim();
    if (!value) return;

    const li = document.createElement("li");

    li.innerHTML = `
        <span>${value}</span>
        <button class="delete">✕</button>
    `;

    li.querySelector(".delete").addEventListener("click", () => {
        li.remove();
    });

    rdvList.appendChild(li);

    rdvInput.value = "";
}

addRdvBtn.addEventListener("click", addRdv);

rdvInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addRdv();
});

/* TODO LIST */

const todoInput = document.querySelector("#todoInput");
const addTodoBtn = document.querySelector("#addTodo");
const todoList = document.querySelector("#todoList");

function addTask() {
    const value = todoInput.value.trim();
    if (!value) return;

    const li = document.createElement("li");

    li.innerHTML = `
        <span>${value}</span>
        <button class="delete">✕</button>
    `;

    li.querySelector(".delete").addEventListener("click", () => {
        li.remove();
    });

    todoList.appendChild(li);

    todoInput.value = "";
}
addTodoBtn.addEventListener("click", addTask);
todoInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
});

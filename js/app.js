// ==========================
// DOM ELEMENTS
// ==========================

const taskInput = document.getElementById("taskInput");
const addTaskButton = document.getElementById("addTaskButton");
const taskList = document.getElementById("tasksList");
const taskLeftContainer = document.getElementById("taskLeftContainer");
const clearCompletedButton = document.getElementById("clearCompletedButton");
const filterButtons = document.querySelectorAll(".filterButton");
const confirmDeleteContainer = document.getElementById("confirmDeleteContainer");
const confirmDeleteMessage = confirmDeleteContainer.querySelector(".confirmDeleteMessage");
const confirmDeleteYes = document.getElementById("confirmDeleteYes");
const confirmDeleteNo = document.getElementById("confirmDeleteNo");


// ==========================
// STATE
// ==========================

let tasks = [];
let currentFilter = "all";
let confirmAction = null;


// ==========================
// INIT
// ==========================

document.addEventListener("DOMContentLoaded", () => {

    const savedTasks = localStorage.getItem("tasks");

    
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    
    renderTasks();
    taskInput.focus();
});


// ==========================
// STORAGE
// ==========================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateApp() {
    saveTasks();
    renderTasks();
}


// ==========================
// ACTIONS
// ==========================

function addTask(text) {

    const task = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(task);
}

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
}

function editTask(id, newText) {

    const task = tasks.find(t => t.id === id);

    if (task) {
        task.text = newText;
    }
}

function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
}

function openConfirmModal(message, onConfirm) {
    confirmDeleteMessage.textContent = message;
    confirmAction = onConfirm;
    confirmDeleteContainer.style.display = "flex";
}

confirmDeleteYes.addEventListener("click", () => {

    if (confirmAction) {
        confirmAction();
    }
    confirmDeleteContainer.style.display = "none";
    confirmAction = null;
});

confirmDeleteNo.addEventListener("click", () => {
    confirmDeleteContainer.style.display = "none";
});


// ==========================
// RENDER
// ==========================

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    filteredTasks.forEach(task => {
        renderTask(task);
    });

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Add your first task above!";
        emptyMessage.classList.add("emptyMessage");
        taskList.appendChild(emptyMessage);
    }

    updateTaskCounter();
    updateClearCompletedButton();
}

function renderTask(task) {

    const taskItem = document.createElement("li");
    taskItem.classList.add("taskItem");
    taskItem.dataset.id = task.id;

    if (task.completed) {
        taskItem.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const taskText = document.createElement("span");
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("deleteButton");

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);
    taskItem.appendChild(deleteButton);

    taskList.appendChild(taskItem);
}


// ==========================
// FILTER
// ==========================

function getFilteredTasks() {

    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}


// ==========================
// UI HELPERS
// ==========================

function updateTaskCounter() {

    const activeTasks = tasks.filter(task => !task.completed).length;

    if (activeTasks === 0) {
        taskLeftContainer.textContent = "No tasks left";
    }
    else if (activeTasks === 1) {
        taskLeftContainer.textContent = "1 task left";
    }
    else {
        taskLeftContainer.textContent = `${activeTasks} tasks left`;
    }
}

function updateClearCompletedButton() {

    const completedTasks = tasks.filter(task => task.completed).length;

    clearCompletedButton.style.display =
        completedTasks > 0 ? "block" : "none";
}


// ==========================
// EVENTS
// ==========================


// ADD TASK

addTaskButton.addEventListener("click", () => {

    const text = taskInput.value.trim();

    if (!text) return;

    addTask(text);

    updateApp();

    taskInput.value = "";
    taskInput.focus();
});


// ENTER KEY

taskInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        addTaskButton.click();
    }

});


// FILTER BUTTONS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        renderTasks();
    });

});


// CLEAR COMPLETED

clearCompletedButton.addEventListener("click", () => {

    clearCompletedTasks();

    updateApp();
});


// ==========================
// EVENT DELEGATION (TASK LIST)
// ==========================

taskList.addEventListener("change", (event) => {

    if (event.target.type === "checkbox") {

        const taskItem = event.target.closest(".taskItem");
        const id = Number(taskItem.dataset.id);

        toggleTask(id);

        updateApp();
    }

});


taskList.addEventListener("click", (event) => {

    if (event.target.classList.contains("deleteButton")) {

        const taskItem = event.target.closest(".taskItem");
        const id = Number(taskItem.dataset.id);
        const task = tasks.find(t => t.id === id);

        openConfirmModal(
            `Are you sure you want to delete the task: "${task.text}"?`,
            () => {
                deleteTask(id);
                updateApp();
            }
        );
    }

});


// ==========================
// EDIT TASK
// ==========================

taskList.addEventListener("dblclick", (event) => {

    if (!event.target.matches("span")) return;

    const taskText = event.target;
    const taskItem = taskText.closest(".taskItem");

    const id = Number(taskItem.dataset.id);

    const editInput = document.createElement("input");
    editInput.value = taskText.textContent;

    taskItem.replaceChild(editInput, taskText);

    editInput.focus();
    editInput.select();


    editInput.addEventListener("blur", () => {

        const newText = editInput.value.trim();

        if (!newText) {
            renderTasks();
            return;
        }

        editTask(id, newText);

        updateApp();
    });


    editInput.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {
            editInput.blur();
        }

        if (event.key === "Escape") {
            renderTasks();
        }

    });

});

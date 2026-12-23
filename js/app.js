
// Get HTML elements
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const planDate = document.getElementById("plan-date");


// Set today's date by default
let selectedDate = getTodayDate();

planDate.value = selectedDate;


// Display tasks for selected date

function displayTasks() {

    const completedList =
        document.getElementById("completed-list");

    const pendingList =
        document.getElementById("pending-list");

    completedList.innerHTML = "";
    pendingList.innerHTML = "";

    const sortedTasks = getSortedTasks(selectedDate);

    sortedTasks.forEach(task => {

        // Create clickable task
        const details = document.createElement("details");

        details.className = "task-item";

        // Task name
        const summary = document.createElement("summary");

        summary.style.cursor = "pointer";

        summary.textContent = task.completed
            ? "✅ " + task.name
            : "❌ " + task.name;

        // Task information
        const info = document.createElement("div");

        info.className = "task-details";

        info.innerHTML = `
            <p>📅 Date: ${task.date || "Not specified"}</p>
            <p>⏱️ Duration: ${task.duration} minutes</p>
            <p>🎯 Priority: ${task.priority}</p>
            <p>⚡ Urgency: ${task.urgency}</p>
            <p>📌 Deadline: ${task.deadline || "Not specified"}</p>
        `;

        // Complete / Undo button
        const completeButton = document.createElement("button");

        completeButton.textContent = task.completed
            ? "Undo"
            : "Mark as Done";

        completeButton.addEventListener("click", function(event) {

            event.preventDefault();

            toggleTask(task.id);

            displayTasks();

        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function(event) {

            event.preventDefault();

            deleteTask(task.id);

            displayTasks();

        });

        info.append(completeButton, deleteButton);

        details.append(summary, info);

        // Put task in correct list
        if (task.completed) {

            completedList.appendChild(details);

        } else {

            pendingList.appendChild(details);

        }

    });

    if (completedList.children.length === 0) {
        completedList.textContent = "No completed tasks yet 🌸";
    }

    if (pendingList.children.length === 0) {
        pendingList.textContent = "All tasks completed! 🎉";
    }

    updateDashboard();
}

// Add a new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const task = {
        name: document.getElementById("task-name").value.trim(),
        category: document.getElementById("category").value,
        duration: Number(document.getElementById("duration").value),
        priority: document.getElementById("priority").value,
        urgency: document.getElementById("urgency").value,
        deadline: document.getElementById("deadline").value,
        date: selectedDate
    };

    if (!task.name || task.duration <= 0) {
        alert("Please enter valid task information.");
        return;
    }

    addTask(task);

    taskForm.reset();

    displayTasks();

});


// Update selected date
planDate.addEventListener("change", function() {

    selectedDate = planDate.value || getTodayDate();

    displayTasks();

});


// Update dashboard
function updateDashboard() {

    const dailyTasks = getTasksForDate(selectedDate);

    const total = dailyTasks.length;

    const completed = dailyTasks.filter(
        task => task.completed
    ).length;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-tasks").textContent = total;

    document.getElementById("completed-tasks").textContent = completed;

    document.getElementById("progress").textContent = progress + "%";

}


// Initial display
displayTasks();

// Generate Smart Schedule
document.getElementById("generate-plan")
    .addEventListener("click", function() {

        const startTime =
            document.getElementById("start-time").value;

        const endTime =
            document.getElementById("end-time").value;

        const result = generateDailyPlan(startTime, endTime , selectedDate);

        const scheduleList =
            document.getElementById("schedule-list");

        scheduleList.innerHTML = "";

        if (result.error) {
            scheduleList.textContent = result.error;
            return;
        }

        if (result.scheduled.length === 0) {
            scheduleList.textContent = "No tasks to schedule!";
        }

        result.scheduled.forEach(task => {

            const item = document.createElement("div");
            item.className = "schedule-item";

            const title = document.createElement("h3");
            title.textContent = task.name;

            const time = document.createElement("p");
            time.textContent = task.start + " - " + task.end;

            const details = document.createElement("p");
            details.textContent =
                task.priority + " | " +
                task.urgency + " | " +
                task.duration + " minutes";

            item.append(title, time, details);
            scheduleList.appendChild(item);

        });

        if (result.unscheduled.length > 0) {

            const warning = document.createElement("h3");
            warning.textContent = "Tasks to reschedule:";

            scheduleList.appendChild(warning);

            result.unscheduled.forEach(task => {

                const item = document.createElement("p");
                item.textContent = task.name;

                scheduleList.appendChild(item);

            });
        }

    });

// SIDEBAR NAVIGATION

function showPage(pageName) {

    // Hide all main sections
    const header = document.querySelector(".main-content header");
    const summary = document.querySelector(".summary");

    const availability = document.getElementById("availability");
    const tasksSection = document.getElementById("tasks");
    const priorityList = document.getElementById("priority-list");
    const schedule = document.getElementById("schedule");

    header.hidden = true;
    summary.hidden = true;
    availability.hidden = true;
    tasksSection.hidden = true;
    priorityList.hidden = true;
    schedule.hidden = true;

    // Show selected page
    if (pageName === "dashboard") {
        header.hidden = false;
        summary.hidden = false;
    }

    else if (pageName === "availability") {
        availability.hidden = false;
    }

    else if (pageName === "tasks") {
        tasksSection.hidden = false;
        priorityList.hidden = false;
    }

    else if (pageName === "schedule") {
        schedule.hidden = false;
    }
}


// Handle sidebar clicks
document.querySelectorAll(".sidebar nav a").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const pageName = this.getAttribute("href").replace("#", "");

        showPage(pageName);

    });

});


// Open Dashboard by default
showPage("dashboard");

// DASHBOARD INTERACTIVE CARDS

const summaryCards = document.querySelectorAll(".summary .card");

// Create details area
const detailsBox = document.createElement("div");

detailsBox.id = "dashboard-details";
detailsBox.className = "panel";

detailsBox.style.display = "none";

document.querySelector(".summary").appendChild(detailsBox);


// Handle card clicks
summaryCards.forEach(card => {

    card.style.cursor = "pointer";

    card.addEventListener("click", function() {

        const cardId = this.querySelector("h3").id;

        const dailyTasks = getTasksForDate(selectedDate);

        let title = "";
        let filteredTasks = [];

        if (cardId === "total-tasks") {

            title = "All My Tasks";
            filteredTasks = dailyTasks;

        }

        else if (cardId === "completed-tasks") {

            title = "Completed Tasks";

            filteredTasks = dailyTasks.filter(
                task => task.completed
            );

        }

        else if (cardId === "progress") {

            title = "My Daily Progress";

            filteredTasks = dailyTasks;

        }

        // Display details
        detailsBox.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = title;

        detailsBox.appendChild(heading);

        if (filteredTasks.length === 0) {

            const message = document.createElement("p");
            message.textContent = "No tasks found.";

            detailsBox.appendChild(message);

        }

        filteredTasks.forEach(task => {

            const item = document.createElement("div");
            item.className = "task-item";

            const name = document.createElement("h3");
            name.textContent = task.name;

            const status = document.createElement("p");
            status.textContent = task.completed
                ? "Status: Completed ✓"
                : "Status: Pending";

            item.append(name, status);

            detailsBox.appendChild(item);

        });

        detailsBox.style.display = "block";

        detailsBox.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    });

});

// WELCOME PAGE NAVIGATION

const startButton = document.getElementById("start-app");

startButton.addEventListener("click", function() {

    // Hide welcome page
    document.getElementById("welcome-screen").style.display = "none";

    // Show application
    document.querySelector(".sidebar").style.display = "block";

    document.querySelector(".main-content").style.display = "block";

    // Open dashboard
    showPage("dashboard");

});
// RETURN TO WELCOME PAGE

document.getElementById("home-logo")
    .addEventListener("click", function() {

        // Hide the application
        document.querySelector(".sidebar").style.display = "none";

        document.querySelector(".main-content").style.display = "none";

        // Show welcome page
        document.getElementById("welcome-screen").style.display = "flex";

    });
function goToWelcome() {

    document.getElementById("welcome-screen").style.display = "flex";

    document.querySelector(".sidebar").style.display = "none";

    document.querySelector(".main-content").style.display = "none";

    window.scrollTo(0, 0);

}



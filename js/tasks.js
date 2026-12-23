
// Get today's date
function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("dailyTasks")) || [];


// Keep old tasks assigned to today
tasks = tasks.map(task => ({
    ...task,
    date: task.date || getTodayDate()
}));


// Save tasks
function saveTasks() {
    localStorage.setItem("dailyTasks", JSON.stringify(tasks));
}


// Add a new task
function addTask(task) {

    const newTask = {
        id: Date.now(),
        name: task.name,
        category: task.category,
        duration: task.duration,
        priority: task.priority,
        urgency: task.urgency,
        deadline: task.deadline,
        date: task.date || getTodayDate(),
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
}


// Get tasks for a specific day
function getTasksForDate(date) {
    return tasks.filter(task => task.date === date);
}


// Delete a task
function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
}


// Complete a task
function toggleTask(id) {

    const task = tasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveTasks();
}


// Sort tasks
function getSortedTasks(date = getTodayDate()) {

    const priorityScore = {
        High: 3,
        Medium: 2,
        Low: 1
    };

    return getTasksForDate(date).sort((a, b) => {

        if (a.completed !== b.completed) {
            return Number(a.completed) - Number(b.completed);
        }

        let scoreA = priorityScore[a.priority] || 0;
        let scoreB = priorityScore[b.priority] || 0;

        if (a.urgency === "Urgent") scoreA += 3;
        if (b.urgency === "Urgent") scoreB += 3;

        return scoreB - scoreA;
    });
}


// Get unfinished tasks
function getPendingTasks(date = getTodayDate()) {
    return getTasksForDate(date).filter(task => !task.completed);
}


// Prepare unfinished tasks
function reschedulePendingTasks(date = getTodayDate()) {

    const pendingTasks = getPendingTasks(date);

    pendingTasks.forEach(task => {
        task.rescheduled = true;
    });

    saveTasks();

    return pendingTasks;
}


// Save old tasks with their dates
saveTasks();


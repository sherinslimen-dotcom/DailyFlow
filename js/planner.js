
// Calculate task importance
function calculateTaskScore(task) {

    let score = 0;

    // Priority
    if (task.priority === "High") score += 30;
    if (task.priority === "Medium") score += 20;
    if (task.priority === "Low") score += 10;

    // Urgency
    if (task.urgency === "Urgent") score += 30;

    // Deadline
    if (task.deadline) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(task.deadline + "T00:00:00");

        const daysLeft = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft < 0) score += 50;
        else if (daysLeft === 0) score += 40;
        else if (daysLeft === 1) score += 30;
        else if (daysLeft <= 3) score += 20;
        else score += 5;
    }

    return score;
}


// Generate daily schedule
function generateDailyPlan(startTime, endTime, date) {

    const start = startTime.split(":").map(Number);
    const end = endTime.split(":").map(Number);

    let currentTime = start[0] * 60 + start[1];
    const endMinutes = end[0] * 60 + end[1];

    if (
        !Number.isFinite(currentTime) ||
        !Number.isFinite(endMinutes) ||
        currentTime >= endMinutes
    ) {
        return {
            error: "Please select valid availability hours.",
            scheduled: [],
            unscheduled: []
        };
    }

    // Get unfinished tasks
    const pendingTasks = tasks
        .filter(task => !task.completed && task.date === date)
        .sort((a, b) =>
            calculateTaskScore(b) - calculateTaskScore(a)
        );

    const scheduled = [];
    const unscheduled = [];

    pendingTasks.forEach(task => {

        const duration = Number(task.duration);

        if (
            !Number.isFinite(duration) ||
            duration <= 0 ||
            duration > endMinutes - currentTime
        ) {
            unscheduled.push(task);
            return;
        }

        const taskStart = currentTime;
        const taskEnd = currentTime + duration;

        scheduled.push({
            ...task,
            start: formatTime(taskStart),
            end: formatTime(taskEnd)
        });

        currentTime = taskEnd + 15;

    });

    return {
        error: null,
        scheduled,
        unscheduled
    };
}


// Convert minutes into HH:MM
function formatTime(minutes) {

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(mins).padStart(2, "0")
    );
}

// Data Structures
let tasks = [];
let goals = [];

// DOM Elements
const tasksBtn = document.getElementById('tasks-btn');
const goalsBtn = document.getElementById('goals-btn');
const timelineBtn = document.getElementById('timeline-btn');
const tasksView = document.getElementById('tasks-view');
const goalsView = document.getElementById('goals-view');
const timelineView = document.getElementById('timeline-view');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const taskList = document.getElementById('task-list');
const goalList = document.getElementById('goal-list');
const timelineList = document.getElementById('timeline-list');
const upcomingList = document.getElementById('upcoming-list');
const upcomingSection = document.getElementById('upcoming-tasks');
const taskCount = document.getElementById('task-count');
const goalCount = document.getElementById('goal-count');

// Task Form Elements
const taskTitle = document.getElementById('task-title');
const taskSubject = document.getElementById('task-subject');
const taskDue = document.getElementById('task-due');
const taskPriority = document.getElementById('task-priority');
const taskDescription = document.getElementById('task-description');
const taskTime = document.getElementById('task-time');
const addTaskBtn = document.getElementById('add-task-btn');

// Goal Form Elements
const goalTitle = document.getElementById('goal-title');
const goalDate = document.getElementById('goal-date');
const addGoalBtn = document.getElementById('add-goal-btn');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    updateProgress();
    renderTasks();
    renderGoals();
    renderTimeline();
    updateUpcoming();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Navigation
    tasksBtn.addEventListener('click', () => switchView('tasks'));
    goalsBtn.addEventListener('click', () => switchView('goals'));
    timelineBtn.addEventListener('click', () => switchView('timeline'));

    // Add Task
    addTaskBtn.addEventListener('click', addTask);

    // Add Goal
    addGoalBtn.addEventListener('click', addGoal);

    // Task status updates (event delegation on task list)
    taskList.addEventListener('change', (e) => {
        if (e.target.classList.contains('status-select')) {
            const taskId = e.target.dataset.taskId;
            const newStatus = e.target.value;
            updateTaskStatus(taskId, newStatus);
        }
    });
}

// View Switching
function switchView(view) {
    // Remove active from all
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    // Add active to selected
    if (view === 'tasks') {
        tasksBtn.classList.add('active');
        tasksView.classList.add('active');
    } else if (view === 'goals') {
        goalsBtn.classList.add('active');
        goalsView.classList.add('active');
    } else if (view === 'timeline') {
        timelineBtn.classList.add('active');
        timelineView.classList.add('active');
    }

    // Re-render current view
    if (view === 'tasks') renderTasks();
    if (view === 'goals') renderGoals();
    if (view === 'timeline') renderTimeline();
    updateUpcoming();
}

// Local Storage
function loadData() {
    const savedTasks = localStorage.getItem('studyPlannerTasks');
    const savedGoals = localStorage.getItem('studyPlannerGoals');
    if (savedTasks) tasks = JSON.parse(savedTasks);
    if (savedGoals) goals = JSON.parse(savedGoals);
}

function saveData() {
    localStorage.setItem('studyPlannerTasks', JSON.stringify(tasks));
    localStorage.setItem('studyPlannerGoals', JSON.stringify(goals));
}

// Add Task
function addTask() {
    const title = taskTitle.value.trim();
    const subject = taskSubject.value.trim();
    const dueDate = taskDue.value;
    const priority = taskPriority.value;
    const description = taskDescription.value.trim();
    const timeEstimate = parseInt(taskTime.value) || 60;

    if (!title || !dueDate) {
        alert('Please fill in Task Title and Due Date.');
        return;
    }

    const newTask = {
        id: Date.now().toString(),
        title,
        subject,
        dueDate,
        priority,
        status: 'pending',
        description,
        timeEstimate
    };

    tasks.push(newTask);
    saveData();
    updateProgress();
    renderTasks();
    updateUpcoming();

    // Reset form
    taskTitle.value = '';
    taskSubject.value = '';
    taskDue.value = '';
    taskPriority.value = 'medium';
    taskDescription.value = '';
    taskTime.value = '60';
}

// Update Task Status
function updateTaskStatus(taskId, status) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = status;
        saveData();
        updateProgress();
        renderTasks(); // Re-render to update visuals
        renderTimeline();
        updateUpcoming();
    }
}

// Add Goal
function addGoal() {
    const title = goalTitle.value.trim();
    const targetDate = goalDate.value;

    if (!title || !targetDate) {
        alert('Please fill in Goal Title and Target Date.');
        return;
    }

    const newGoal = {
        id: Date.now().toString(),
        title,
        targetDate,
        progress: 0, // Manual progress; can be extended
        tasks: [] // Placeholder for task IDs if linked later
    };

    goals.push(newGoal);
    saveData();
    renderGoals();

    // Reset form
    goalTitle.value = '';
    goalDate.value = '';
}

// Render Tasks
function renderTasks() {
    taskCount.textContent = `${tasks.length} total tasks`;
    if (tasks.length === 0) {
        taskList.innerHTML = '<p class="empty-state">No tasks yet. Add your first task to get started!</p>';
        return;
    }

    taskList.innerHTML = tasks.map(task => `
        <div class="task-item ${task.priority}" data-task-id="${task.id}">
            <div class="task-title">${task.title}</div>
            <div class="task-meta">${task.subject} • Due: ${new Date(task.dueDate).toLocaleDateString()}</div>
            ${task.description ? `<div class="task-meta">${task.description}</div>` : ''}
            <div class="task-meta">Est. time: ${task.timeEstimate} minutes</div>
            <select class="status-select" data-task-id="${task.id}" value="${task.status}">
                <option value="pending" ${task.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="in-progress" ${task.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
        </div>
    `).join('');
}

// Render Goals
function renderGoals() {
    goalCount.textContent = `${goals.length} ongoing goals`;
    if (goals.length === 0) {
        goalList.innerHTML = '<p class="empty-state">No goals yet. Create your first study goal!</p>';
        return;
    }

    goalList.innerHTML = goals.map(goal => `
        <div class="goal-item">
            <div class="goal-title">${goal.title}</div>
            <div class="goal-meta">Target: ${new Date(goal.targetDate).toLocaleDateString()}</div>
            <div class="progress-bar" style="height: 0.5rem; margin: 0.5rem 0;">
                <div class="progress-fill" style="width: ${goal.progress}%;"></div>
            </div>
            <div class="goal-meta">${goal.progress}% complete</div>
        </div>
    `).join('');
}

// Render Timeline
function renderTimeline() {
    const upcomingTasks = tasks
        .filter(task => task.status !== 'completed')
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    if (upcomingTasks.length === 0) {
        timelineList.innerHTML = '<p class="empty-state">No upcoming tasks. Add tasks to see your timeline!</p>';
        return;
    }

    timelineList.innerHTML = upcomingTasks.map(task => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-title">${task.title}</div>
                <div class="timeline-meta">${task.subject}</div>
                <div class="timeline-meta">Due: ${new Date(task.dueDate).toLocaleDateString()} • ${task.timeEstimate} minutes</div>
            </div>
            <span class="status-select status-${task.status}">${task.status.replace('-', ' ')}</span>
        </div>
    `).join('');
}

// Update Progress
function updateProgress() {
    if (tasks.length === 0) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% complete (0 of 0 tasks)';
        return;
    }
    const completed = tasks.filter(task => task.status === 'completed').length;
    const percentage = Math.round((completed / tasks.length) * 100);
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}% complete (${completed} of ${tasks.length} tasks)`;
}

// Update Upcoming Tasks Section
function updateUpcoming() {
    const upcomingTasks = tasks
        .filter(task => task.status !== 'completed')
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 3);

    if (upcomingTasks.length === 0) {
        upcomingSection.style.display = 'none';
        return;
    }

    upcomingSection.style.display = 'block';
    upcomingList.innerHTML = upcomingTasks.map(task => `
        <div class="upcoming-item">
            <div>
                <div class="upcoming-title">${task.title}</div>
                <div class="upcoming-meta">Due: ${new Date(task.dueDate).toLocaleDateString()}</div>
            </div>
            <span class="status-select status-${task.status}">${task.status.replace('-', ' ')}</span>
        </div>
    `).join('');
}

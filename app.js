/* ============================================
   MYTASKS - COMPLETE APPLICATION
   HTML + CSS + JavaScript + IndexedDB
============================================ */

(() => {
    "use strict";

    // ============================================
    // 1. DOM ELEMENTS
    // ============================================

    const el = {
        reminderToggle: document.getElementById("reminderToggle"),
        themeToggle: document.getElementById("themeToggle"),

        taskCount: document.getElementById("taskCount"),
        taskList: document.getElementById("taskList"),
        emptyState: document.getElementById("emptyState"),
        emptyTitle: document.getElementById("emptyTitle"),
        emptyMessage: document.getElementById("emptyMessage"),

        filterButtons: document.querySelectorAll(".filter-btn"),

        openAddModal: document.getElementById("openAddModal"),
        taskModal: document.getElementById("taskModal"),
        modalTitle: document.getElementById("modalTitle"),
        closeModal: document.getElementById("closeModal"),
        cancelModal: document.getElementById("cancelModal"),

        taskForm: document.getElementById("taskForm"),
        taskId: document.getElementById("taskId"),
        taskTitle: document.getElementById("taskTitle"),
        taskDescription: document.getElementById("taskDescription"),
        taskDate: document.getElementById("taskDate"),
        taskPriority: document.getElementById("taskPriority"),
        taskCategory: document.getElementById("taskCategory"),
        saveTaskBtn: document.getElementById("saveTaskBtn")
    };


    // ============================================
    // 2. APPLICATION STATE
    // ============================================

    let tasks = [];

    let currentFilter = "all";

    let editingTaskId = null;

    let reminderIntervalId = null;

    const THEME_KEY = "myTasksTheme";
    const REMINDER_CHECK_MS = 30 * 60 * 1000;


    // ============================================
    // 3. DATABASE CHECK
    // ============================================

    if (!window.TaskDB) {
        console.error("TaskDB not found. Check database.js loading order.");
        alert("Database could not be loaded. Please refresh the page.");
        return;
    }


    // ============================================
    // 4. DATE UTILITIES
    // ============================================

    function getTodayDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    function formatDate(dateString) {
        if (!dateString) return "No due date";

        const date = new Date(dateString + "T00:00:00");

        if (isNaN(date.getTime())) return "Invalid date";

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    function generateId() {
        if (window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }

        return Date.now().toString(36) +
            Math.random().toString(36).substring(2);
    }


    // ============================================
    // 5. HTML SECURITY & INLINE MATERIAL ICONS
    // ============================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }


    // Google Material Symbols / Material Icons paths inlined for offline reliability.
    function icon(name) {
        const paths = {
            bell: '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5S10.5 3.17 10.5 4v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>',
            bellOff: '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C8.73 5.06 7.82 5.66 7.14 6.45L4.27 3.58 3 4.85l2.73 2.73C5.27 8.59 5 9.77 5 11v5l-2 2v1h14.73l2 2 1.27-1.27L18 16z"/>',
            moon: '<path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>',
            sun: '<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>',
            edit: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
            delete: '<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>'
        };
        return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;
    }


    // ============================================
    // 6. DUE DATE REMINDER NOTIFICATIONS
    // ============================================

    function supportsNotifications() {
        return typeof window !== "undefined" && "Notification" in window;
    }


    function updateReminderButtonUI() {
        if (!el.reminderToggle) return;

        el.reminderToggle.classList.remove("enabled", "blocked");

        if (!supportsNotifications()) {
            el.reminderToggle.innerHTML = icon("bellOff");
            el.reminderToggle.setAttribute("aria-label", "Notifications not supported on this browser");
            el.reminderToggle.setAttribute("title", "Notifications not supported");
            return;
        }

        const permission = Notification.permission;

        if (permission === "granted") {
            el.reminderToggle.innerHTML = icon("bell");
            el.reminderToggle.classList.add("enabled");
            el.reminderToggle.setAttribute("aria-label", "Due date reminders enabled");
            el.reminderToggle.setAttribute("title", "Due date reminders enabled");
        } else if (permission === "denied") {
            el.reminderToggle.innerHTML = icon("bellOff");
            el.reminderToggle.classList.add("blocked");
            el.reminderToggle.setAttribute("aria-label", "Notifications blocked in browser settings");
            el.reminderToggle.setAttribute("title", "Notifications blocked in browser settings");
        } else {
            el.reminderToggle.innerHTML = icon("bell");
            el.reminderToggle.setAttribute("aria-label", "Enable due date reminders");
            el.reminderToggle.setAttribute("title", "Enable due date reminders");
        }
    }


    async function requestReminderPermission() {
        if (!supportsNotifications()) {
            alert("Notifications are not supported in this browser.");
            return;
        }

        if (Notification.permission === "granted") {
            alert("Due date reminders are already enabled! You'll be notified on a task's due date if it isn't completed.");
            await checkDueDateReminders();
            return;
        }

        if (Notification.permission === "denied") {
            alert("Notifications are blocked for this site. Please allow Notifications in your browser/site settings.");
            updateReminderButtonUI();
            return;
        }

        try {
            const result = await Notification.requestPermission();
            updateReminderButtonUI();

            if (result === "granted") {
                await showTaskNotification(
                    "MyTasks Reminders Enabled",
                    "We'll remind you on a task's due date if it's still pending.",
                    "mytasks-reminder-enabled"
                );
                await checkDueDateReminders();
            }
        } catch (error) {
            console.warn("Notification permission request failed:", error);
        }
    }


    async function showTaskNotification(title, body, tag) {
        if (!supportsNotifications() || Notification.permission !== "granted") {
            return;
        }

        try {
            if ("serviceWorker" in navigator) {
                const registration = await navigator.serviceWorker.getRegistration();
                if (registration && typeof registration.showNotification === "function") {
                    await registration.showNotification(title, {
                        body,
                        icon: "icons/icon-192.png",
                        badge: "icons/icon-192.png",
                        tag,
                        renotify: false
                    });
                    return;
                }
            }

            new Notification(title, {
                body,
                icon: "icons/icon-192.png",
                tag
            });
        } catch (error) {
            console.warn("Could not show notification:", error);
        }
    }


    async function checkDueDateReminders() {
        if (!supportsNotifications() || Notification.permission !== "granted") {
            return;
        }

        const today = getTodayDate();
        let anyUpdated = false;

        for (const task of tasks) {
            // Skip completed tasks or tasks without a due date
            if (task.completed || !task.date) continue;

            // Only remind once per task per day
            if (task.lastRemindedDate === today) continue;

            if (task.date === today) {
                await showTaskNotification(
                    "Last Date Today: " + task.title,
                    `Today is the last date (${formatDate(task.date)}) to complete "${task.title}".`,
                    `mytasks-due-${task.id}-${today}`
                );
                task.lastRemindedDate = today;
                anyUpdated = true;
            } else if (task.date < today) {
                await showTaskNotification(
                    "Overdue Task: " + task.title,
                    `"${task.title}" was due on ${formatDate(task.date)} and is still pending.`,
                    `mytasks-overdue-${task.id}-${today}`
                );
                task.lastRemindedDate = today;
                anyUpdated = true;
            }

            if (anyUpdated) {
                try {
                    await window.TaskDB.saveTask({
                        ...task,
                        lastRemindedDate: today
                    });
                } catch (error) {
                    console.warn("Could not save reminder state:", error);
                }
            }
        }
    }


    // ============================================
    // 7. THEME MANAGEMENT
    // ============================================

    function applyTheme(theme) {
        const isDark = theme === "dark";

        document.body.classList.toggle("dark", isDark);

        el.themeToggle.innerHTML = icon(isDark ? "sun" : "moon");

        el.themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light theme" : "Switch to dark theme"
        );

        const meta = document.querySelector('meta[name="theme-color"]');

        if (meta) {
            meta.content = isDark ? "#11131d" : "#f7f8fc";
        }
    }


    function loadTheme() {
        let savedTheme = "light";

        try {
            savedTheme = localStorage.getItem(THEME_KEY) || "light";
        } catch (error) {
            console.warn("Theme preference unavailable:", error);
        }

        applyTheme(savedTheme);
    }


    function toggleTheme() {
        const isDark = document.body.classList.contains("dark");

        const newTheme = isDark ? "light" : "dark";

        applyTheme(newTheme);

        try {
            localStorage.setItem(THEME_KEY, newTheme);
        } catch (error) {
            console.warn("Could not save theme:", error);
        }
    }


    // ============================================
    // 8. OPEN TASK POPUP
    // ============================================

    function openModal(task = null) {
        editingTaskId = task ? task.id : null;

        el.taskForm.reset();

        if (task) {
            el.modalTitle.textContent = "Edit Task";

            el.taskId.value = task.id;
            el.taskTitle.value = task.title;
            el.taskDescription.value = task.description || "";
            el.taskDate.value = task.date || "";
            el.taskPriority.value = task.priority || "medium";
            el.taskCategory.value = task.category || "Personal";

            el.saveTaskBtn.textContent = "Update Task";

        } else {
            el.modalTitle.textContent = "Add New Task";

            el.taskId.value = "";

            el.taskPriority.value = "medium";
            el.taskCategory.value = "Personal";

            el.saveTaskBtn.textContent = "Save Task";
        }

        el.taskModal.classList.add("active");

        document.body.style.overflow = "hidden";

        setTimeout(() => {
            el.taskTitle.focus();
        }, 100);
    }


    // ============================================
    // 9. CLOSE TASK POPUP
    // ============================================

    function closeModal() {
        el.taskModal.classList.remove("active");

        document.body.style.overflow = "";

        el.taskForm.reset();

        editingTaskId = null;
    }


    // ============================================
    // 10. SAVE TASK
    // ============================================

    async function saveTask(event) {
        event.preventDefault();

        const title = el.taskTitle.value.trim();

        if (!title) {
            alert("Please enter a task title.");
            el.taskTitle.focus();
            return;
        }

        const existingTask = editingTaskId
            ? tasks.find(task => task.id === editingTaskId)
            : null;

        const newDate = el.taskDate.value;
        const dateChanged = existingTask && existingTask.date !== newDate;

        const task = {
            id: editingTaskId || generateId(),

            title: title,

            description: el.taskDescription.value.trim(),

            date: newDate,

            priority: el.taskPriority.value,

            category: el.taskCategory.value,

            completed: existingTask
                ? Boolean(existingTask.completed)
                : false,

            lastRemindedDate: dateChanged
                ? null
                : (existingTask ? existingTask.lastRemindedDate || null : null),

            createdAt: existingTask
                ? existingTask.createdAt
                : new Date().toISOString(),

            updatedAt: new Date().toISOString()
        };

        el.saveTaskBtn.disabled = true;

        el.saveTaskBtn.textContent = "Saving...";

        try {
            await window.TaskDB.saveTask(task);

            await loadTasks();

            await checkDueDateReminders();

            closeModal();

        } catch (error) {
            console.error("Task save error:", error);

            alert("Unable to save task. Please try again.");

        } finally {
            el.saveTaskBtn.disabled = false;

            el.saveTaskBtn.textContent = editingTaskId
                ? "Update Task"
                : "Save Task";
        }
    }


    // ============================================
    // 11. LOAD TASKS FROM INDEXEDDB
    // ============================================

    async function loadTasks() {
        try {
            tasks = await window.TaskDB.getAllTasks();

            if (!Array.isArray(tasks)) {
                tasks = [];
            }

            renderTasks();

        } catch (error) {
            console.error("Database loading error:", error);

            alert("Unable to load tasks. Please refresh the application.");
        }
    }


    // ============================================
    // 12. FILTER TASKS
    // ============================================

    function getFilteredTasks() {
        const today = getTodayDate();

        switch (currentFilter) {

            case "today":
                return tasks.filter(task =>
                    !task.completed && task.date === today
                );

            case "upcoming":
                return tasks.filter(task =>
                    !task.completed &&
                    task.date &&
                    task.date > today
                );

            case "completed":
                return tasks.filter(task =>
                    Boolean(task.completed)
                );

            default:
                return [...tasks];
        }
    }


    // ============================================
    // 13. CREATE TASK CARD
    // ============================================

    function createTaskCard(task) {
        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        card.dataset.taskId = task.id;

        const priority = ["low", "medium", "high"].includes(task.priority)
            ? task.priority
            : "medium";

        const title = escapeHTML(task.title);

        const description = escapeHTML(task.description);

        const category = escapeHTML(task.category);

        const date = formatDate(task.date);

        const today = getTodayDate();
        const dueToday = !task.completed && task.date && task.date === today;
        const overdue = !task.completed && task.date && task.date < today;

        card.innerHTML = `
            <input
                type="checkbox"
                class="task-checkbox"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task as ${task.completed ? "pending" : "completed"}"
            >

            <div class="task-content">

                <h3 class="task-title">${title}</h3>

                ${description
                ? `<p class="task-description">${description}</p>`
                : ""
            }

                <div class="task-meta">

                    <span class="task-badge priority-${priority}">
                        ${priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </span>

                    <span class="task-badge">${category}</span>

                    <span class="task-badge">${escapeHTML(date)}</span>

                    ${dueToday
                ? `<span class="task-badge priority-medium">Last day today</span>`
                : ""
            }

                    ${overdue
                ? `<span class="task-badge priority-high">Overdue</span>`
                : ""
            }

                </div>

            </div>

            <div class="task-actions">

                <button
                    type="button"
                    class="task-action-btn edit-btn"
                    aria-label="Edit task"
                    title="Edit task"
                >${icon("edit")}</button>

                <button
                    type="button"
                    class="task-action-btn delete-btn"
                    aria-label="Delete task"
                    title="Delete task"
                >${icon("delete")}</button>

            </div>
        `;

        return card;
    }


    // ============================================
    // 14. DISPLAY TASKS
    // ============================================

    function renderTasks() {
        const filteredTasks = getFilteredTasks();

        // Sort pending tasks first, then due date.
        filteredTasks.sort((a, b) => {

            if (Boolean(a.completed) !== Boolean(b.completed)) {
                return a.completed ? 1 : -1;
            }

            if (!a.date) return 1;

            if (!b.date) return -1;

            return a.date.localeCompare(b.date);
        });

        el.taskList.innerHTML = "";

        const hasTasks = filteredTasks.length > 0;
        el.taskList.hidden = !hasTasks;
        el.emptyState.hidden = hasTasks;

        if (!hasTasks) {
            const emptyCopy = {
                all: ["No tasks yet", "Create a task to get your day organized."],
                today: ["Nothing planned for today", "Add a task with today's date and it will show up here."],
                upcoming: ["No upcoming tasks", "Tasks scheduled for a future date will appear here."],
                completed: ["Nothing completed yet", "When you finish a task, it will appear here."]
            };
            const copy = emptyCopy[currentFilter] || emptyCopy.all;
            if (el.emptyTitle) el.emptyTitle.textContent = copy[0];
            if (el.emptyMessage) el.emptyMessage.textContent = copy[1];
        }

        const fragment = document.createDocumentFragment();

        filteredTasks.forEach(task => {
            fragment.appendChild(createTaskCard(task));
        });

        el.taskList.appendChild(fragment);

        el.taskCount.textContent =
            `${filteredTasks.length} ${filteredTasks.length === 1 ? "task" : "tasks"
            }`;
    }


    // ============================================
    // 15. CHANGE FILTER
    // ============================================

    function setFilter(filter) {
        const validFilters = [
            "all",
            "today",
            "upcoming",
            "completed"
        ];

        if (!validFilters.includes(filter)) return;

        currentFilter = filter;

        el.filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );
        });

        renderTasks();
    }


    // ============================================
    // 16. EDIT TASK
    // ============================================

    function editTask(id) {
        const task = tasks.find(item => item.id === id);

        if (!task) {
            alert("Task not found.");
            return;
        }

        openModal(task);
    }


    // ============================================
    // 17. DELETE TASK WITH CONFIRMATION
    // ============================================

    async function deleteTask(id) {
        const task = tasks.find(item => item.id === id);

        if (!task) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) return;

        try {
            await window.TaskDB.deleteTask(id);

            await loadTasks();

        } catch (error) {
            console.error("Delete error:", error);

            alert("Unable to delete task.");
        }
    }


    // ============================================
    // 18. COMPLETE / PENDING TASK
    // ============================================

    async function toggleTaskCompletion(id) {
        const task = tasks.find(item => item.id === id);

        if (!task) return;

        const updatedTask = {
            ...task,

            completed: !task.completed,

            updatedAt: new Date().toISOString()
        };

        try {
            await window.TaskDB.saveTask(updatedTask);

            await loadTasks();

        } catch (error) {
            console.error("Task update error:", error);

            alert("Unable to update task status.");
        }
    }


    // ============================================
    // 19. TASK CARD CLICK EVENTS
    // ============================================

    el.taskList.addEventListener("click", event => {

        const card = event.target.closest(".task-card");

        if (!card) return;

        const id = card.dataset.taskId;

        if (event.target.closest(".edit-btn")) {
            editTask(id);
        }

        if (event.target.closest(".delete-btn")) {
            deleteTask(id);
        }
    });


    // Checkbox event delegation.
    el.taskList.addEventListener("change", event => {

        if (!event.target.matches(".task-checkbox")) return;

        const card = event.target.closest(".task-card");

        if (!card) return;

        toggleTaskCompletion(card.dataset.taskId);
    });


    // ============================================
    // 20. FILTER BUTTON EVENTS
    // ============================================

    el.filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            setFilter(button.dataset.filter);

        });
    });


    // ============================================
    // 21. ADD TASK BUTTON
    // ============================================

    el.openAddModal.addEventListener("click", () => {
        openModal();
    });


    // ============================================
    // 22. FORM SUBMISSION
    // ============================================

    el.taskForm.addEventListener("submit", saveTask);


    // ============================================
    // 23. CLOSE POPUP BUTTONS
    // ============================================

    el.closeModal.addEventListener("click", closeModal);

    el.cancelModal.addEventListener("click", closeModal);


    // Close when clicking outside the popup.
    el.taskModal.addEventListener("click", event => {

        if (event.target === el.taskModal) {
            closeModal();
        }
    });


    // Close popup using Escape key.
    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            el.taskModal.classList.contains("active")
        ) {
            closeModal();
        }
    });


    // ============================================
    // 24. REMINDER & THEME BUTTONS
    // ============================================

    if (el.reminderToggle) {
        el.reminderToggle.addEventListener("click", requestReminderPermission);
    }

    el.themeToggle.addEventListener("click", toggleTheme);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            updateReminderButtonUI();
            checkDueDateReminders();
        }
    });


    // ============================================
    // 25. APPLICATION INITIALIZATION
    // ============================================

    async function initializeApp() {

        try {

            loadTheme();

            updateReminderButtonUI();

            // Open IndexedDB.
            await window.TaskDB.openDatabase();

            // Load previously saved tasks.
            await loadTasks();

            // Set default filter.
            setFilter("all");

            // Check due-date reminders for today/overdue incomplete tasks.
            await checkDueDateReminders();

            if (!reminderIntervalId) {
                reminderIntervalId = setInterval(() => {
                    checkDueDateReminders();
                }, REMINDER_CHECK_MS);
            }

            console.log("MyTasks initialized successfully!");

        } catch (error) {

            console.error("MyTasks initialization failed:", error);

            alert(
                "MyTasks could not initialize its database. " +
                "Please check your browser settings and refresh."
            );
        }
    }


    // ============================================
    // 26. START APPLICATION
    // ============================================

    initializeApp();

})();


// Register Service Worker for offline support
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("./service-worker.js")
            .then(() => console.log("Service Worker registered successfully"))
            .catch((error) => {
                console.error("Service Worker registration failed:", error);
            });
    });
}

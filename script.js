
/* =========================
   STUDYSPARK - JAVASCRIPT
   ========================= */


/* =========================
   1. PAGE NAVIGATION
   ========================= */

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const featureCards = document.querySelectorAll(".feature-card");

function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);
    const selectedLink = document.querySelector(`[data-page="${pageId}"]`);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

navLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

featureCards.forEach(card => {
    card.addEventListener("click", function() {
        showPage(this.dataset.target);
    });
});


/* =========================
   2. CURRENT DATE
   ========================= */

const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
}


/* =========================
   3. TASK MANAGEMENT
   ========================= */

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyTasks = document.getElementById("emptyTasks");

let tasks = [];

try {
    const savedTasks = localStorage.getItem("studySparkTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}

function saveTasks() {
    try {
        localStorage.setItem("studySparkTasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Could not save tasks:", error);
    }
}

function addTask(title) {
    const task = {
        id: Date.now() + Math.random(),
        title: title,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    renderTasks();
}

function toggleTask(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);

    saveTasks();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-task";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });

    emptyTasks.classList.toggle("hidden", tasks.length !== 0);

    updateTaskStatistics();
}

function updateTaskStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const remaining = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("remainingTasks").textContent = remaining;

    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("taskProgressPercentage").textContent =
        percentage + "%";

    document.getElementById("taskProgressBar").style.width =
        percentage + "%";

    document.getElementById("taskPageCounter").textContent =
        total + (total === 1 ? " task" : " tasks");

    const progressMessage = document.getElementById("progressMessage");

    if (total === 0) {
        progressMessage.textContent =
            "Your day starts with one small step.";
    } else if (percentage === 100) {
        progressMessage.textContent =
            "Amazing! You completed all your tasks today!";
    } else if (percentage >= 50) {
        progressMessage.textContent =
            "Great progress! Keep going, you're doing well.";
    } else {
        progressMessage.textContent =
            "Every small step brings you closer to your goals.";
    }
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title !== "") {
        addTask(title);

        taskInput.value = "";
        taskInput.focus();
    }
});

renderTasks();


/* =========================
   4. FOCUS TIMER
   ========================= */

const timerDisplay = document.getElementById("timerDisplay");

const startTimerButton = document.getElementById("startTimer");
const pauseTimerButton = document.getElementById("pauseTimer");
const resetTimerButton = document.getElementById("resetTimer");

const focusModeButton = document.getElementById("focusMode");
const breakModeButton = document.getElementById("breakMode");

const timerModeLabel = document.getElementById("timerModeLabel");
const timerMessage = document.getElementById("timerMessage");

const TIMER_MODES = {
    focus: {
        duration: 25 * 60,
        label: "FOCUS TIME"
    },

    break: {
        duration: 5 * 60,
        label: "BREAK TIME"
    }
};

let currentMode = "focus";
let remainingTime = TIMER_MODES.focus.duration;

let timerInterval = null;
let endTime = null;


/* TIMER SOUND */

let audioContext = null;

function playTimerSound() {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
            return;
        }

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const notes = [660, 880, 660];

        notes.forEach((frequency, index) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            const startTime = audioContext.currentTime + index * 0.22;

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            gain.gain.setValueAtTime(0.0001, startTime);
            gain.gain.exponentialRampToValueAtTime(
                0.15,
                startTime + 0.03
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                startTime + 0.18
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(startTime);
            oscillator.stop(startTime + 0.2);
        });

    } catch (error) {
        console.log("Timer sound is not available:", error);
    }
}


/* DISPLAY TIMER */

function updateTimerDisplay() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}


/* STOP TIMER */

function stopTimerInterval() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    endTime = null;
}


/* TIMER COMPLETED */

function completeTimer() {
    stopTimerInterval();

    remainingTime = 0;
    updateTimerDisplay();

    if (currentMode === "focus") {
        timerMessage.textContent =
            "Focus session complete! Time to take a 5-minute break.";

    } else {
        timerMessage.textContent =
            "Break completed! You're ready for another focus session.";
    }

    playTimerSound();
}


/* TIMER COUNTDOWN */

function tickTimer() {
    if (endTime === null) {
        return;
    }

    remainingTime = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );

    updateTimerDisplay();

    if (remainingTime <= 0) {
        completeTimer();
    }
}


/* START */

function startTimer() {
    if (timerInterval !== null) {
        return;
    }

    if (remainingTime <= 0) {
        remainingTime = TIMER_MODES[currentMode].duration;
        updateTimerDisplay();
    }

    endTime = Date.now() + remainingTime * 1000;

    timerMessage.textContent =
        currentMode === "focus"
            ? "Stay focused. You can do this!"
            : "Relax and enjoy your short break.";

    if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
    }

    timerInterval = setInterval(tickTimer, 250);

    tickTimer();
}


/* PAUSE */

function pauseTimer() {
    if (timerInterval !== null) {
        tickTimer();
        stopTimerInterval();

        timerMessage.textContent =
            "Timer paused. Take your time.";
    }
}


/* RESET */

function resetTimer() {
    stopTimerInterval();

    remainingTime = TIMER_MODES[currentMode].duration;

    updateTimerDisplay();

    timerMessage.textContent = "Ready when you are.";
}


/* CHANGE TIMER MODE */

function selectTimerMode(mode) {
    if (!TIMER_MODES[mode]) {
        return;
    }

    stopTimerInterval();

    currentMode = mode;
    remainingTime = TIMER_MODES[currentMode].duration;

    focusModeButton.classList.toggle(
        "active",
        currentMode === "focus"
    );

    breakModeButton.classList.toggle(
        "active",
        currentMode === "break"
    );

    timerModeLabel.textContent = TIMER_MODES[currentMode].label;

    timerMessage.textContent =
        currentMode === "focus"
            ? "Ready for a 25-minute focus session?"
            : "Time to relax for 5 minutes.";

    updateTimerDisplay();
}


/* TIMER BUTTON EVENTS */

startTimerButton.addEventListener("click", startTimer);

pauseTimerButton.addEventListener("click", pauseTimer);

resetTimerButton.addEventListener("click", resetTimer);

focusModeButton.addEventListener("click", function() {
    selectTimerMode("focus");
});

breakModeButton.addEventListener("click", function() {
    selectTimerMode("break");
});

updateTimerDisplay();


/* =========================
   5. STUDY MOOD
   ========================= */

const moodCards = document.querySelectorAll(".mood-card");

const moodMessage = document.getElementById("moodMessage");

const moodMessages = {
    motivated:
        "That's wonderful! Use this energy to make progress, one task at a time.",

    normal:
        "That's perfectly fine. You don't need extraordinary energy to make progress.",

    tired:
        "Take things gently. Choose a small task and give yourself time to rest too.",

    stressed:
        "Take a breath. You don't have to do everything at once. Start with one small step."
};

moodCards.forEach(card => {
    card.addEventListener("click", function() {

        moodCards.forEach(moodCard => {
            moodCard.classList.remove("selected");
        });

        this.classList.add("selected");

        const mood = this.dataset.mood;

        moodMessage.querySelector("p").textContent =
            moodMessages[mood];
    });
});


/* =========================
   6. DAILY BOOST
   ========================= */

const quoteText = document.getElementById("quoteText");

const newQuoteButton = document.getElementById("newQuoteButton");

let lastQuoteIndex = -1;


function getRandomQuote() {
    if (
        !Array.isArray(motivationQuotes) ||
        motivationQuotes.length === 0
    ) {
        return "Keep going, one step at a time.";
    }

    if (motivationQuotes.length === 1) {
        return motivationQuotes[0];
    }

    let randomIndex;

    do {
        randomIndex = Math.floor(
            Math.random() * motivationQuotes.length
        );
    } while (randomIndex === lastQuoteIndex);

    lastQuoteIndex = randomIndex;

    return motivationQuotes[randomIndex];
}


function changeQuote() {
    quoteText.textContent = getRandomQuote();
}

newQuoteButton.addEventListener("click", changeQuote);

changeQuote() ;

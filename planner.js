/* =====================================
   STUDYSPARK - STUDY PLANNER
   ===================================== */

(function () {
    "use strict";

    const STORAGE_KEY = "studySparkPlanner";

    const plannerForm = document.getElementById("plannerForm");
    const subjectInput = document.getElementById("plannerSubject");
    const sessionInput = document.getElementById("plannerSession");
    const dayInput = document.getElementById("plannerDay");
    const timeInput = document.getElementById("plannerTime");
    const plannerList = document.getElementById("plannerList");
    const emptyPlanner = document.getElementById("emptyPlanner");

    if (
        !plannerForm ||
        !subjectInput ||
        !sessionInput ||
        !dayInput ||
        !timeInput ||
        !plannerList ||
        !emptyPlanner
    ) {
        console.warn("Study Planner HTML elements were not found.");
        return;
    }

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    let sessions = loadSessions();

    function loadSessions() {
        try {
            const savedSessions = localStorage.getItem(STORAGE_KEY);
            const parsedSessions = savedSessions
                ? JSON.parse(savedSessions)
                : [];

            return Array.isArray(parsedSessions) ? parsedSessions : [];
        } catch (error) {
            console.error("Could not load planner sessions:", error);
            return [];
        }
    }

    function saveSessions() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
        } catch (error) {
            console.error("Could not save planner sessions:", error);
            alert("Your session could not be saved. Please check your browser storage.");
        }
    }

    function addSession(subject, title, day, time) {
        const newSession = {
            id: Date.now().toString() + Math.random().toString(16).slice(2),
            subject: subject,
            title: title,
            day: day,
            time: time
        };

        sessions.push(newSession);

        saveSessions();
        renderSessions();
    }

    function deleteSession(sessionId) {
        sessions = sessions.filter(function (session) {
            return session.id !== sessionId;
        });

        saveSessions();
        renderSessions();
    }

    function createSessionCard(session) {
        const card = document.createElement("article");
        card.className = "planner-session-card";

        const information = document.createElement("div");
        information.className = "planner-session-info";

        const subject = document.createElement("span");
        subject.className = "planner-subject";
        subject.textContent = session.subject;

        const title = document.createElement("h3");
        title.className = "planner-session-title";
        title.textContent = session.title;

        const details = document.createElement("p");
        details.className = "planner-session-details";
        details.textContent = session.day + " · " + session.time;

        information.appendChild(subject);
        information.appendChild(title);
        information.appendChild(details);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "planner-delete-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete " + session.title);

        deleteButton.addEventListener("click", function () {
            deleteSession(session.id);
        });

        card.appendChild(information);
        card.appendChild(deleteButton);

        return card;
    }

    function renderSessions() {
        plannerList.innerHTML = "";

        const sortedSessions = [...sessions].sort(function (a, b) {
            const dayDifference = days.indexOf(a.day) - days.indexOf(b.day);

            if (dayDifference !== 0) {
                return dayDifference;
            }

            return a.time.localeCompare(b.time);
        });

        emptyPlanner.classList.toggle(
            "hidden",
            sortedSessions.length > 0
        );

        days.forEach(function (day) {
            const daySessions = sortedSessions.filter(function (session) {
                return session.day === day;
            });

            if (daySessions.length === 0) {
                return;
            }

            const dayGroup = document.createElement("section");
            dayGroup.className = "planner-day-group";

            const dayTitle = document.createElement("h3");
            dayTitle.className = "planner-day-title";
            dayTitle.textContent = day;

            const dayCards = document.createElement("div");
            dayCards.className = "planner-day-sessions";

            daySessions.forEach(function (session) {
                dayCards.appendChild(createSessionCard(session));
            });

            dayGroup.appendChild(dayTitle);
            dayGroup.appendChild(dayCards);

            plannerList.appendChild(dayGroup);
        });
    }

    plannerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const subject = subjectInput.value.trim();
        const title = sessionInput.value.trim();
        const day = dayInput.value;
        const time = timeInput.value;

        if (!subject || !title || !day || !time) {
            alert("Please complete all fields.");
            return;
        }

        addSession(subject, title, day, time);

        plannerForm.reset();
        subjectInput.focus();
    });

    renderSessions();

})();
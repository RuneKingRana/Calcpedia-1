document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const minutesDisplay = document.getElementById('minutes');
    const secondsDisplay = document.getElementById('seconds');
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const progressRing = document.querySelector('.progress-ring-circle');
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettings = document.getElementById('closeSettings');
    const taskInput = document.getElementById('taskInput');
    const saveTask = document.getElementById('saveTask');
    const taskList = document.getElementById('taskList');
    const focusCountDisplay = document.getElementById('focusCount');
    const totalTimeDisplay = document.getElementById('totalTime');
    const streakDisplay = document.getElementById('streak');

    // Settings
    const autoStartBreaks = document.getElementById('autoStartBreaks');
    const soundEnabled = document.getElementById('soundEnabled');
    const darkMode = document.getElementById('darkMode');

    // Timer variables
    let timeLeft;
    let timerId = null;
    let currentMode = 'focus';
    let isPaused = true;
    
    // Stats variables
    let focusCount = 0;
    let totalFocusTime = 0;
    let streak = 0;
    let lastCompletedDate = null;

    // Constants
    const CIRCUMFERENCE = 2 * Math.PI * 90; // Circle radius is 90
    progressRing.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;

    // Sound effects
    const timerCompleteSound = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1pbXyCgqdzi4yOfXmEkZiVhHp+jI2Of3iOmKGYkH+AmKCknYyBh5OlqqSOkpWLlZKPhYeElY+LhYKDjZGMiYOBhIqNioiCgoiMjYuGgoSIjI2LiYSBhYqNjYmEg4iMjY2Jg4GFio2OioSChImMjYuGgYOHi42LhoGChIqNjImDgoWJjIyJhIKFiYyMioWChImLjIqFgoSIi4yKhYKEiIuMioWChIeMi4qFgoSHi4uKhYKDh4qLioWCg4eKi4qFgoOHiouKhYKDhoqLioWCg4aKi4qFgoOGiYuKhYKDhomLioWCg4aJioqFgoOGiYqKhYKDhomKioWCg4WJioqFgoOFiYqKhYKDhYmKioWCg4WJioqFgoOFiIqKhYKDhYiKioWCg4WIioqFgoOFiIqKhYKDhYiKioWCgoWIioqEgoOFiIqKhIKDhYiJioSCg4WIiYqEgoOFiImKhIKDhIiJioSCg4SIiYqEgoOEiImKhIKDhIiJioSCg4SIiYqEgoOEiImJhIKDhIeJiYSCg4SHiYmEgoOEh4mJhIKDhIeJiYSCg4SHiYmEgoOEh4mJhIKChIeJiYSCgoSHiYmEgoKEh4iJhIKChIeIiYSCgoSHiImEgoKEh4iJhIKChIeIiYSCgoSHiImEgoKEh4iJhIKChIaIiYSCgoSGiImEgoKEhoiJhIKChIaIiYSCgoSGiImEgoKEhoiIhIKChIaIiISCgoSGiIiEgoKEhoiIhIKChIaIiISCgoSGiIiEgoKEhoiIhIKChIaIiISCgoSFiIiEgoKEhYiIhIKChIWIiISCgoSFiIiEgoKEhYiIhIKChIWIiISCgoSFiIiEgoKEhYiIhIKChIWIiISCgoSFh4iEgoKEhYeIhIKChIWHiISCgoSFh4iEgoKEhYeIhIKChIWHiISCgoSFh4iEgoKEhYeIhIKChIWHiISCgoSFh4iEgoKEhYeIhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgoSFh4eEgoKEhYeHhIKChIWHh4SCgg==');
    
    // Load settings from localStorage
    loadSettings();
    loadStats();

    // Initialize timer display
    updateDisplay(25, 0);

    // Event Listeners
    startBtn.addEventListener('click', toggleTimer);
    resetBtn.addEventListener('click', resetTimer);
    modeBtns.forEach(btn => btn.addEventListener('click', changeMode));
    
    settingsBtn.addEventListener('click', () => {
        settingsModal.style.display = 'flex';
        settingsModal.classList.add('fade-in');
    });

    closeSettings.addEventListener('click', () => {
        settingsModal.style.display = 'none';
    });

    // Settings event listeners
    autoStartBreaks.addEventListener('change', saveSettings);
    soundEnabled.addEventListener('change', saveSettings);
    darkMode.addEventListener('change', () => {
        saveSettings();
        updateTheme();
    });

    // Task management
    saveTask.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    function toggleTimer() {
        if (isPaused) {
            startTimer();
            startBtn.innerHTML = '<i class="fas fa-pause"></i>';
            startBtn.classList.add('pulse');
        } else {
            pauseTimer();
            startBtn.innerHTML = '<i class="fas fa-play"></i>';
            startBtn.classList.remove('pulse');
        }
        isPaused = !isPaused;
    }

    function startTimer() {
        if (timerId) return;

        timerId = setInterval(() => {
            const minutes = parseInt(minutesDisplay.textContent);
            const seconds = parseInt(secondsDisplay.textContent);
            
            if (seconds === 0 && minutes === 0) {
                timerComplete();
                return;
            }

            let newSeconds = seconds - 1;
            let newMinutes = minutes;

            if (newSeconds < 0) {
                newSeconds = 59;
                newMinutes--;
            }

            updateDisplay(newMinutes, newSeconds);
            updateProgress(newMinutes, newSeconds);
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerId);
        timerId = null;
    }

    function resetTimer() {
        pauseTimer();
        const minutes = parseInt(document.querySelector('.mode-btn.active').dataset.time);
        updateDisplay(minutes, 0);
        updateProgress(minutes, 0);
        isPaused = true;
        startBtn.innerHTML = '<i class="fas fa-play"></i>';
        startBtn.classList.remove('pulse');
    }

    function updateDisplay(minutes, seconds) {
        minutesDisplay.textContent = String(minutes).padStart(2, '0');
        secondsDisplay.textContent = String(seconds).padStart(2, '0');
    }

    function updateProgress(minutes, seconds) {
        const totalSeconds = minutes * 60 + seconds;
        const maxSeconds = parseInt(document.querySelector('.mode-btn.active').dataset.time) * 60;
        const progress = 1 - (totalSeconds / maxSeconds);
        const offset = CIRCUMFERENCE * progress;
        progressRing.style.strokeDashoffset = offset;
    }

    function changeMode(e) {
        modeBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentMode = e.target.dataset.mode;
        resetTimer();
    }

    function timerComplete() {
        pauseTimer();
        if (soundEnabled.checked) {
            timerCompleteSound.play();
        }

        if (currentMode === 'focus') {
            updateStats();
        }

        // Auto-start breaks if enabled
        if (autoStartBreaks.checked) {
            const nextMode = currentMode === 'focus' ? 'short' : 'focus';
            document.querySelector(`[data-mode="${nextMode}"]`).click();
            startTimer();
        } else {
            resetTimer();
        }
    }

    function updateStats() {
        focusCount++;
        totalFocusTime += 25; // Add completed focus session time
        
        // Update streak
        const today = new Date().toLocaleDateString();
        if (lastCompletedDate !== today) {
            if (lastCompletedDate === new Date(Date.now() - 86400000).toLocaleDateString()) {
                streak++;
            } else {
                streak = 1;
            }
            lastCompletedDate = today;
        }

        focusCountDisplay.textContent = focusCount;
        totalTimeDisplay.textContent = `${totalFocusTime}m`;
        streakDisplay.textContent = streak;

        saveStats();
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        if (!taskText) return;

        const li = document.createElement('li');
        li.innerHTML = `
            ${taskText}
            <span class="task-time">${new Date().toLocaleTimeString()}</span>
        `;
        taskList.insertBefore(li, taskList.firstChild);
        taskInput.value = '';

        // Limit task history to 10 items
        if (taskList.children.length > 10) {
            taskList.removeChild(taskList.lastChild);
        }
    }

    function loadSettings() {
        const settings = JSON.parse(localStorage.getItem('pomodoroSettings')) || {};
        autoStartBreaks.checked = settings.autoStartBreaks ?? false;
        soundEnabled.checked = settings.soundEnabled ?? true;
        darkMode.checked = settings.darkMode ?? true;
        updateTheme();
    }

    function saveSettings() {
        const settings = {
            autoStartBreaks: autoStartBreaks.checked,
            soundEnabled: soundEnabled.checked,
            darkMode: darkMode.checked
        };
        localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
    }

    function loadStats() {
        const stats = JSON.parse(localStorage.getItem('pomodoroStats')) || {};
        focusCount = stats.focusCount ?? 0;
        totalFocusTime = stats.totalFocusTime ?? 0;
        streak = stats.streak ?? 0;
        lastCompletedDate = stats.lastCompletedDate;

        focusCountDisplay.textContent = focusCount;
        totalTimeDisplay.textContent = `${totalFocusTime}m`;
        streakDisplay.textContent = streak;
    }

    function saveStats() {
        const stats = {
            focusCount,
            totalFocusTime,
            streak,
            lastCompletedDate
        };
        localStorage.setItem('pomodoroStats', JSON.stringify(stats));
    }

    function updateTheme() {
        document.body.style.background = darkMode.checked
            ? 'linear-gradient(135deg, var(--bg), #1a1a3f)'
            : 'linear-gradient(135deg, #f0f0f0, #e0e0e0)';
        document.body.style.color = darkMode.checked ? '#ffffff' : '#000000';
    }
});

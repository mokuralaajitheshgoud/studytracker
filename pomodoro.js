/**
 * pomodoro.js
 * Logic for the Pomodoro Timer component.
 */

class PomodoroTimer {
    constructor() {
        this.workTime = 25 * 60; // 25 minutes
        this.breakTime = 5 * 60; // 5 minutes
        this.currentTime = this.workTime;
        this.timerInterval = null;
        this.isWorking = true;
        this.isRunning = false;
        this.sessionsCompleted = 0;

        // UI Elements
        this.displayEl = document.getElementById('timer-display');
        this.modeEl = document.getElementById('timer-mode');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.sessionCountEl = document.getElementById('session-count');
        this.progressCircle = document.querySelector('.progress-ring__circle');

        if (this.progressCircle) {
            this.circumference = this.progressCircle.r.baseVal.value * 2 * Math.PI;
            this.progressCircle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
            this.progressCircle.style.strokeDashoffset = 0;
        }

        this.bindEvents();
        this.updateDisplay();
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
    }

    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startBtn.classList.add('hidden');
        this.pauseBtn.classList.remove('hidden');

        // Request notification permission if not granted
        if (Notification.permission === "default") {
            Notification.requestPermission();
        }

        this.timerInterval = setInterval(() => {
            this.currentTime--;
            this.updateDisplay();

            if (this.currentTime <= 0) {
                this.completePhase();
            }
        }, 1000);
    }

    pause() {
        this.isRunning = false;
        clearInterval(this.timerInterval);
        this.pauseBtn.classList.add('hidden');
        this.startBtn.classList.remove('hidden');
        this.startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
    }

    reset() {
        this.pause();
        this.isWorking = true;
        this.currentTime = this.workTime;
        this.modeEl.innerText = "Pomodoro";
        this.startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Focus Now';
        this.updateDisplay();
    }

    completePhase() {
        this.pause();

        if (this.isWorking) {
            // Completed a work session
            this.sessionsCompleted++;
            this.sessionCountEl.innerText = `Sessions: ${this.sessionsCompleted}`;
            
            // Log session to DB
            if (window.db) {
                db.addSession(25, 'Focus Session');
                if (window.Dashboard) {
                    window.Dashboard.updateChart(); // Trigger chart update if dashboard is loaded
                }
            }

            this.notifyUser("Pomodoro Completed!", "Time for a short break.");
            
            this.isWorking = false;
            this.currentTime = this.breakTime;
            this.modeEl.innerText = "Break";
            this.startBtn.innerHTML = '<i class="fa-solid fa-mug-hot"></i> Start Break';
        } else {
            // Completed a break
            this.notifyUser("Break Over!", "Time to focus.");
            
            this.isWorking = true;
            this.currentTime = this.workTime;
            this.modeEl.innerText = "Pomodoro";
            this.startBtn.innerHTML = '<i class="fa-solid fa-play"></i> Focus Now';
        }

        this.updateDisplay();
    }

    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;
        
        this.displayEl.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.title = `${this.displayEl.innerText} - ${this.isWorking ? 'Focus' : 'Break'} | StudyTracker`;

        if (this.progressCircle) {
            const total = this.isWorking ? this.workTime : this.breakTime;
            const progress = this.currentTime / total;
            const offset = this.circumference - (progress * this.circumference);
            this.progressCircle.style.strokeDashoffset = offset;
            
            // Change color based on mode
            this.progressCircle.style.stroke = this.isWorking ? 'var(--primary-color)' : 'var(--accent-color)';
        }
    }

    notifyUser(title, body) {
        if (Notification.permission === "granted") {
            new Notification(title, { body, icon: '/favicon.ico' });
        } else {
            alert(`${title}\n${body}`);
        }
    }
}

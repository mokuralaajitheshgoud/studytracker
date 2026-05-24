/**
 * dashboard.js
 * Handles Dashboard UI rendering, Chart.js, Tasks list, and Spaced Repetition flow.
 */

class DashboardController {
    constructor() {
        this.chartInstance = null;
        this.dueCards = [];
        this.currentCardIndex = 0;

        // Elements
        this.streakCounter = document.getElementById('streak-counter');
        this.taskListEl = document.getElementById('task-list');
        this.addTaskBtn = document.getElementById('add-task-btn');
        this.taskInputContainer = document.getElementById('task-input-container');
        this.saveTaskBtn = document.getElementById('save-task-btn');
        this.newTaskInput = document.getElementById('new-task-input');
        this.newTaskSubject = document.getElementById('new-task-subject');

        // SM2 Elements
        this.dueCountEl = document.getElementById('due-count');
        this.startReviewBtn = document.getElementById('start-review-btn');
        this.cardDisplay = document.getElementById('card-display');
        this.cardFront = document.getElementById('card-front');
        this.cardBack = document.getElementById('card-back');
        this.showAnswerBtn = document.getElementById('show-answer-btn');
        this.qualityControls = document.getElementById('quality-controls');

        this.init();
    }

    init() {
        this.updateStreak();
        this.renderTasks();
        this.initChart();
        this.updateDueCardsCount();
        this.bindEvents();
    }

    bindEvents() {
        // Tasks
        this.addTaskBtn.addEventListener('click', () => {
            this.taskInputContainer.classList.toggle('hidden');
            if (!this.taskInputContainer.classList.contains('hidden')) {
                this.newTaskInput.focus();
            }
        });

        this.saveTaskBtn.addEventListener('click', () => this.handleAddTask());
        this.newTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddTask();
        });

        // SM2 Flow
        this.startReviewBtn.addEventListener('click', () => this.startReviewFlow());
        this.showAnswerBtn.addEventListener('click', () => this.showCardAnswer());
        
        document.querySelectorAll('.quality-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const q = parseInt(e.target.dataset.q, 10);
                this.handleCardQuality(q);
            });
        });
    }

    // --- User Streak ---
    updateStreak() {
        if (this.streakCounter && window.db) {
            this.streakCounter.innerText = db.getStreak();
        }
    }

    // --- Tasks ---
    handleAddTask() {
        const text = this.newTaskInput.value.trim();
        const subject = this.newTaskSubject.value;
        if (text && window.db) {
            db.addTask(text, subject);
            this.newTaskInput.value = '';
            this.taskInputContainer.classList.add('hidden');
            this.renderTasks();
        }
    }

    renderTasks() {
        if (!this.taskListEl || !window.db) return;
        
        const tasks = db.getTasks();
        this.taskListEl.innerHTML = '';
        
        if (tasks.length === 0) {
            this.taskListEl.innerHTML = '<li class="task-item" style="justify-content:center; color: var(--text-muted)">No tasks for today. Awesome!</li>';
            return;
        }

        // Sort: uncompleted first
        tasks.sort((a, b) => a.completed === b.completed ? 0 : a.completed ? 1 : -1);

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="task-content">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}">
                        ${task.completed ? '<i class="fa-solid fa-check"></i>' : ''}
                    </div>
                    <span class="task-text">${task.text}</span>
                </div>
                <div style="display:flex; gap: 10px; align-items:center;">
                    <span class="task-subject">${task.subject}</span>
                    <button class="icon-btn small delete-task-btn" data-id="${task.id}" style="width:24px;height:24px;font-size:10px;"><i class="fa-solid fa-xmark"></i></button>
                </div>
            `;
            this.taskListEl.appendChild(li);
        });

        // Add Listeners
        this.taskListEl.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('click', (e) => {
                // Don't toggle if clicking the delete button
                if (e.target.closest('.delete-task-btn')) return;
                
                const id = parseInt(item.querySelector('.task-checkbox').dataset.id, 10);
                db.toggleTask(id);
                this.renderTasks();
            });
        });

        this.taskListEl.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id, 10);
                db.deleteTask(id);
                this.renderTasks();
            });
        });
    }

    // --- SM2 Flow ---
    updateDueCardsCount() {
        if (window.db) {
            this.dueCards = db.getDueCards();
            this.dueCountEl.innerText = this.dueCards.length;
            
            if (this.dueCards.length === 0) {
                this.startReviewBtn.disabled = true;
                this.startReviewBtn.innerText = "All caught up!";
                this.startReviewBtn.style.background = "var(--bg-surface-hover)";
            } else {
                this.startReviewBtn.disabled = false;
                this.startReviewBtn.innerText = "Start Review";
                this.startReviewBtn.style.background = "var(--primary-color)";
            }
        }
    }

    startReviewFlow() {
        if (this.dueCards.length === 0) return;
        
        this.startReviewBtn.classList.add('hidden');
        this.cardDisplay.classList.remove('hidden');
        document.querySelector('.due-cards-summary').classList.add('hidden');
        
        this.currentCardIndex = 0;
        this.showCurrentCard();
    }

    showCurrentCard() {
        const card = this.dueCards[this.currentCardIndex];
        this.cardFront.innerText = card.front;
        this.cardBack.innerText = card.back;
        
        this.cardBack.classList.add('hidden');
        this.qualityControls.classList.add('hidden');
        this.showAnswerBtn.classList.remove('hidden');
    }

    showCardAnswer() {
        this.showAnswerBtn.classList.add('hidden');
        this.cardBack.classList.remove('hidden');
        this.qualityControls.classList.remove('hidden');
    }

    handleCardQuality(quality) {
        const card = this.dueCards[this.currentCardIndex];
        
        // Calculate new SM-2 parameters
        const result = SM2.calculate(quality, card.repetitions, card.easeFactor, card.interval);
        
        // Update DB
        db.updateCard(card.id, result);

        // Move to next card
        this.currentCardIndex++;
        
        if (this.currentCardIndex < this.dueCards.length) {
            this.showCurrentCard();
        } else {
            // Finished review
            this.cardDisplay.classList.add('hidden');
            document.querySelector('.due-cards-summary').classList.remove('hidden');
            this.startReviewBtn.classList.remove('hidden');
            this.updateDueCardsCount();
        }
    }

    // --- Charts ---
    initChart() {
        const ctx = document.getElementById('studyChart');
        if (!ctx || !window.Chart) return;

        // Default Dark Mode settings for Chart.js
        Chart.defaults.color = '#94a3b8';
        Chart.defaults.font.family = "'Inter', sans-serif";

        this.chartInstance = new Chart(ctx, {
            type: 'bar',
            data: this.getChartData(),
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 41, 59, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#cbd5e1',
                        padding: 12,
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        title: {
                            display: true,
                            text: 'Minutes'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    getChartData() {
        // Group recent sessions by subject
        let dataMap = { 'Math': 0, 'Science': 0, 'History': 0, 'Programming': 0, 'General': 0 };
        
        if (window.db) {
            const sessions = db.getRecentSessions(7);
            sessions.forEach(s => {
                if (dataMap[s.subject] !== undefined) {
                    dataMap[s.subject] += s.duration;
                } else {
                    dataMap['General'] += s.duration;
                }
            });
            
            // Add some dummy data if empty so the chart looks nice initially
            if (sessions.length === 0) {
                dataMap = { 'Math': 120, 'Science': 45, 'History': 60, 'Programming': 150, 'General': 25 };
            }
        }

        return {
            labels: Object.keys(dataMap),
            datasets: [{
                label: 'Minutes Studied',
                data: Object.values(dataMap),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)', // Indigo
                    'rgba(236, 72, 153, 0.8)', // Pink
                    'rgba(16, 185, 129, 0.8)', // Emerald
                    'rgba(245, 158, 11, 0.8)', // Amber
                    'rgba(148, 163, 184, 0.8)' // Slate
                ],
                borderRadius: 4
            }]
        };
    }

    updateChart() {
        if (this.chartInstance) {
            this.chartInstance.data = this.getChartData();
            this.chartInstance.update();
        }
    }
}

// Attach to window so it can be called from pomodoro.js
window.DashboardController = DashboardController;

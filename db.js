/**
 * db.js
 * LocalStorage wrapper to simulate a database for the StudyTracker MVP.
 */

const DB_KEY = 'studyTrackerDB';

const defaultData = {
    user: {
        name: 'Student',
        streak: 0,
        lastActive: null
    },
    tasks: [],
    sessions: [], // Study sessions { id, date, duration, subject }
    cards: [
        // Pre-populate some dummy cards for demo purposes
        { id: 1, front: "What is the capital of France?", back: "Paris", nextReview: new Date().toISOString(), interval: 0, repetitions: 0, easeFactor: 2.5 },
        { id: 2, front: "In what year did the Titanic sink?", back: "1912", nextReview: new Date().toISOString(), interval: 0, repetitions: 0, easeFactor: 2.5 },
        { id: 3, front: "What is the powerhouse of the cell?", back: "Mitochondria", nextReview: new Date(Date.now() - 86400000).toISOString(), interval: 1, repetitions: 1, easeFactor: 2.6 } // Due yesterday
    ]
};

class LocalDB {
    constructor() {
        this.data = this.loadData();
        this.checkStreak();
    }

    loadData() {
        const raw = localStorage.getItem(DB_KEY);
        if (raw) {
            try {
                return JSON.parse(raw);
            } catch (e) {
                console.error("Error parsing DB data", e);
                return defaultData;
            }
        }
        return JSON.parse(JSON.stringify(defaultData));
    }

    save() {
        localStorage.setItem(DB_KEY, JSON.stringify(this.data));
    }

    // --- User & Streak ---
    checkStreak() {
        const today = new Date().toDateString();
        if (this.data.user.lastActive !== today) {
            if (this.data.user.lastActive) {
                const last = new Date(this.data.user.lastActive);
                const current = new Date();
                const diffTime = Math.abs(current - last);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 1) {
                    // Continuing streak
                } else if (diffDays > 1) {
                    this.data.user.streak = 0; // Reset streak
                }
            } else {
                this.data.user.streak = 0;
            }
            this.data.user.lastActive = today;
            this.save();
        }
    }

    incrementStreak() {
        this.data.user.streak += 1;
        this.save();
    }

    getStreak() {
        return this.data.user.streak;
    }

    // --- Tasks ---
    getTasks() {
        return this.data.tasks;
    }

    addTask(text, subject) {
        const task = {
            id: Date.now(),
            text,
            subject,
            completed: false,
            createdAt: new Date().toISOString()
        };
        this.data.tasks.push(task);
        this.save();
        return task;
    }

    toggleTask(id) {
        const task = this.data.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
        }
    }

    deleteTask(id) {
        this.data.tasks = this.data.tasks.filter(t => t.id !== id);
        this.save();
    }

    // --- Study Sessions ---
    addSession(durationMinutes, subject) {
        this.data.sessions.push({
            id: Date.now(),
            date: new Date().toISOString(),
            duration: durationMinutes,
            subject: subject || 'General'
        });
        this.save();
        
        // Also ensure streak is updated if it's the first session of the day
        const today = new Date().toDateString();
        if (this.data.user.lastActive !== today) {
             this.data.user.lastActive = today;
             this.data.user.streak += 1;
             this.save();
        }
    }

    getRecentSessions(days = 7) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        return this.data.sessions.filter(s => new Date(s.date) >= cutoff);
    }

    // --- Spaced Repetition (Cards) ---
    getDueCards() {
        const now = new Date();
        return this.data.cards.filter(c => new Date(c.nextReview) <= now);
    }

    updateCard(id, updates) {
        const idx = this.data.cards.findIndex(c => c.id === id);
        if (idx !== -1) {
            this.data.cards[idx] = { ...this.data.cards[idx], ...updates };
            this.save();
        }
    }
}

const db = new LocalDB();

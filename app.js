/**
 * app.js
 * Main initialization script.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    window.Pomodoro = new PomodoroTimer();
    window.Dashboard = new DashboardController();

    // Check for notification permission
    if ("Notification" in window) {
        if (Notification.permission === "default") {
            console.log("Notification permission not yet granted.");
        }
    }
});

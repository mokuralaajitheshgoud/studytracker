import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import './Pomodoro.css';

const Pomodoro = () => {
    const WORK_TIME = 25 * 60;
    const BREAK_TIME = 5 * 60;

    const [timeLeft, setTimeLeft] = useState(WORK_TIME);
    const [isRunning, setIsRunning] = useState(false);
    const [isWorking, setIsWorking] = useState(true);
    const [sessionsCompleted, setSessionsCompleted] = useState(0);

    useEffect(() => {
        let interval = null;
        if (isRunning && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(time => time - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            handlePhaseComplete();
        }
        return () => clearInterval(interval);
    }, [isRunning, timeLeft]);

    const handlePhaseComplete = async () => {
        setIsRunning(false);
        if (isWorking) {
            setSessionsCompleted(prev => prev + 1);
            
            // Call Backend API to log session
            try {
                await fetch('http://localhost:8000/api/sessions/stop', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        session_id: sessionsCompleted + 1,
                        end_time: new Date().toISOString(),
                        duration_minutes: 25
                    })
                });
            } catch (e) {
                console.error("Failed to log session:", e);
            }

            if (Notification.permission === 'granted') {
                new Notification('Pomodoro Completed!', { body: 'Time for a short break.' });
            }
            setIsWorking(false);
            setTimeLeft(BREAK_TIME);
        } else {
            if (Notification.permission === 'granted') {
                new Notification('Break Over!', { body: 'Time to focus.' });
            }
            setIsWorking(true);
            setTimeLeft(WORK_TIME);
        }
    };

    const toggleTimer = () => {
        if (!isRunning && Notification.permission === 'default') {
            Notification.requestPermission();
        }
        setIsRunning(!isRunning);
        
        // Log start session
        if (!isRunning && isWorking) {
            fetch('http://localhost:8000/api/sessions/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_type: 'Pomodoro' })
            }).catch(console.error);
        }
    };

    const resetTimer = () => {
        setIsRunning(false);
        setIsWorking(true);
        setTimeLeft(WORK_TIME);
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const totalTime = isWorking ? WORK_TIME : BREAK_TIME;
    const progress = (totalTime - timeLeft) / totalTime;
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (progress * circumference);

    return (
        <div className="pomodoro-widget glass-panel">
            <div className="widget-header">
                <h2>{isWorking ? 'Focus Timer' : 'Break Time'}</h2>
            </div>
            
            <div className="timer-display">
                <svg className="progress-ring" width="200" height="200">
                    <circle 
                        className="progress-ring__circle" 
                        stroke={isWorking ? "var(--primary-color)" : "var(--accent-color)"}
                        strokeWidth="8" 
                        fill="transparent" 
                        r="90" 
                        cx="100" 
                        cy="100"
                        style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                    />
                </svg>
                <div className="time-left">{formatTime(timeLeft)}</div>
                <div className="timer-mode">{isWorking ? 'Pomodoro' : 'Break'}</div>
            </div>

            <div className="timer-controls">
                <button onClick={toggleTimer} className="primary-btn">
                    {isRunning ? <><Pause size={18} /> Pause</> : (isWorking ? <><Play size={18} /> Focus Now</> : <><Coffee size={18} /> Start Break</>)}
                </button>
                <button onClick={resetTimer} className="icon-btn">
                    <RotateCcw size={18} />
                </button>
            </div>
            
            <div className="timer-settings">
                <span>Sessions: {sessionsCompleted}</span>
            </div>
        </div>
    );
};

export default Pomodoro;

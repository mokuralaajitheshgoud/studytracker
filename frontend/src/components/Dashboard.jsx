import React, { useState, useEffect } from 'react';
import Pomodoro from './Pomodoro';
import StudyChart from './StudyChart';
import { Plus, X, Brain } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState('');

    useEffect(() => {
        // Fetch tasks from backend
        fetch('http://localhost:8000/api/schedule/daily')
            .then(res => res.json())
            .then(data => setTasks(data))
            .catch(console.error);
    }, []);

    const handleAddTask = () => {
        if (!newTask.trim()) return;
        
        fetch('http://localhost:8000/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTask, priority: 3 })
        })
        .then(res => res.json())
        .then(task => {
            setTasks([...tasks, task]);
            setNewTask('');
        })
        .catch(console.error);
    };

    const toggleTask = (id) => {
        setTasks(tasks.map(t => t.task_id === id ? { ...t, is_completed: !t.is_completed } : t));
        // Real implementation would also call a PUT endpoint to update DB
    };

    return (
        <div className="dashboard-grid">
            {/* Pomodoro Widget */}
            <div className="widget-wrapper pomodoro-wrapper">
                <Pomodoro />
            </div>

            {/* High Priority Tasks Widget */}
            <div className="widget tasks-widget glass-panel">
                <div className="widget-header">
                    <h2>High Priority</h2>
                </div>
                <div className="task-input-container">
                    <input 
                        type="text" 
                        value={newTask} 
                        onChange={(e) => setNewTask(e.target.value)} 
                        placeholder="What needs to be done?" 
                        onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                    />
                    <button onClick={handleAddTask} className="icon-btn"><Plus size={18} /></button>
                </div>
                <ul className="task-list">
                    {tasks.map(task => (
                        <li key={task.task_id} className={`task-item ${task.is_completed ? 'completed' : ''}`} onClick={() => toggleTask(task.task_id)}>
                            <div className="task-content">
                                <div className={`task-checkbox ${task.is_completed ? 'checked' : ''}`}></div>
                                <span className="task-text">{task.title}</span>
                            </div>
                        </li>
                    ))}
                    {tasks.length === 0 && <li className="task-item" style={{justifyContent: 'center', color: 'var(--text-muted)'}}>No tasks for today.</li>}
                </ul>
            </div>

            {/* Spaced Repetition Due Widget */}
            <div className="widget sm2-widget glass-panel">
                <div className="widget-header">
                    <h2><Brain size={20} className="icon-primary" /> Due for Review</h2>
                </div>
                <div className="due-cards-summary">
                    <div className="due-count">3</div>
                    <div className="due-label">Cards Due Today</div>
                </div>
                <div className="review-area">
                    <button className="primary-btn full-width">Start Review</button>
                </div>
            </div>

            {/* Data Visualization Widget */}
            <div className="widget-wrapper chart-wrapper">
                <StudyChart />
            </div>
        </div>
    );
};

export default Dashboard;

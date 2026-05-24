import React from 'react';
import Dashboard from './components/Dashboard';
import { GraduationCap, LayoutDashboard, ListTodo, Layers, BarChart3, User, Flame } from 'lucide-react';
import './App.css';

function App() {
  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo">
          <GraduationCap size={28} className="icon-primary" />
          <span>StudyTracker</span>
        </div>
        <nav className="nav-links">
          <a href="#" className="nav-item active"><LayoutDashboard size={18} /> Dashboard</a>
          <a href="#" className="nav-item"><ListTodo size={18} /> Tasks</a>
          <a href="#" className="nav-item"><Layers size={18} /> Flashcards</a>
          <a href="#" className="nav-item"><BarChart3 size={18} /> Analytics</a>
        </nav>
        <div className="user-profile">
          <div className="avatar"><User size={20} /></div>
          <div className="user-info">
            <span className="user-name">Student</span>
            <span className="user-streak"><Flame size={14} /> <span>3</span> Day Streak</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Welcome back! Here's your actionable data for today.</p>
          </div>
        </header>

        <Dashboard />
      </main>
    </div>
  );
}

export default App;

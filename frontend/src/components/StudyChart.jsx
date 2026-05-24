import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const StudyChart = () => {
  // Chart default styles
  ChartJS.defaults.color = '#94a3b8';
  ChartJS.defaults.font.family = "'Inter', sans-serif";

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        padding: 12,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
          drawBorder: false,
        },
        title: {
          display: true,
          text: 'Minutes',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const data = {
    labels: ['Math', 'Science', 'History', 'Programming', 'General'],
    datasets: [
      {
        label: 'Minutes Studied',
        data: [120, 45, 60, 150, 25], // Dummy data
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)', // Indigo
          'rgba(236, 72, 153, 0.8)', // Pink
          'rgba(16, 185, 129, 0.8)', // Emerald
          'rgba(245, 158, 11, 0.8)', // Amber
          'rgba(148, 163, 184, 0.8)', // Slate
        ],
        borderRadius: 4,
      },
    ],
  };

  return (
    <div className="widget chart-widget glass-panel">
      <div className="widget-header">
        <h2>Time Spent (Last 7 Days)</h2>
      </div>
      <div className="chart-container" style={{ position: 'relative', height: '300px', width: '100%' }}>
        <Bar options={options} data={data} />
      </div>
    </div>
  );
};

export default StudyChart;

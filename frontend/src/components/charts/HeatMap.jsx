import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, Tooltip, Legend);

// Simple heat-matrix simulator using stacked bars representing hourly/daily heat maps
const HeatMap = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Simulated traffic levels (morning, afternoon, evening)
  const morningTraffic = [30, 45, 25, 55, 60, 80, 70];
  const afternoonTraffic = [50, 65, 45, 75, 85, 95, 90];
  const eveningTraffic = [40, 50, 35, 60, 70, 90, 85];

  const chartData = {
    labels: days,
    datasets: [
      {
        label: 'Morning (08:00 - 12:00)',
        data: morningTraffic,
        backgroundColor: 'rgba(20, 184, 166, 0.4)', // Light Teal
      },
      {
        label: 'Afternoon (12:00 - 17:00)',
        data: afternoonTraffic,
        backgroundColor: 'rgba(20, 184, 166, 0.7)', // Medium Teal
      },
      {
        label: 'Evening (17:00 - 22:00)',
        data: eveningTraffic,
        backgroundColor: 'rgba(20, 184, 166, 0.95)', // Deep Teal
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', font: { size: 10 } },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
      },
    },
    scales: {
      x: {
        stacked: true,
        ticks: { color: '#94a3b8' },
        grid: { display: false },
      },
      y: {
        stacked: true,
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
    },
  };

  return (
    <div className="h-full w-full min-h-[300px]">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default HeatMap;

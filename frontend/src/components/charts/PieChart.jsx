import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ data = [], labels = [] }) => {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: [
          '#14b8a6', // Teal
          '#3b82f6', // Blue
          '#f59e0b', // Amber
          '#ef4444', // Red
          '#8b5cf6', // Violet
          '#ec4899', // Pink
        ],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 20,
          font: {
            size: 11,
          },
        },
      },
    },
  };

  return (
    <div className="h-full w-full min-h-[300px] flex items-center justify-center">
      <Pie data={chartData} options={options} />
    </div>
  );
};

export default PieChart;

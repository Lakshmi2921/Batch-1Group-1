import React from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

const ClusterGraph = ({ segments = [] }) => {
  // Mock grouping customer clusters coordinates (e.g. Income vs Spending loyalty mapping)
  // Premium segment, Churn risk, Dormant etc.
  const clusterColors = {
    premium: '#10b981', // Emerald
    frequent_buyer: '#3b82f6', // Blue
    regular: '#6366f1', // Indigo
    new: '#06b6d4', // Cyan
    dormant: '#94a3b8', // Gray
    churn_risk: '#ef4444', // Red
    high_value: '#f59e0b', // Amber
    seasonal: '#ec4899', // Pink
  };

  const datasets = Object.keys(clusterColors).map((key) => {
    // Generate scattered cluster points for the visualization
    const pointsCount = 10;
    const baseCoords = {
      premium: { x: 80, y: 80 },
      frequent_buyer: { x: 60, y: 70 },
      regular: { x: 50, y: 50 },
      new: { x: 20, y: 30 },
      dormant: { x: 30, y: 15 },
      churn_risk: { x: 70, y: 20 },
      high_value: { x: 90, y: 60 },
      seasonal: { x: 45, y: 65 },
    }[key];

    const data = Array.from({ length: pointsCount }).map(() => ({
      x: baseCoords.x + (Math.random() - 0.5) * 15,
      y: baseCoords.y + (Math.random() - 0.5) * 15,
    }));

    return {
      label: key.replace('_', ' ').toUpperCase(),
      data,
      backgroundColor: clusterColors[key],
      pointRadius: 6,
      pointHoverRadius: 8,
    };
  });

  const chartData = {
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          boxWidth: 10,
          font: { size: 9 },
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: 'Purchase Frequency Score', color: '#94a3b8' },
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
      y: {
        title: { display: true, text: 'Lifetime Spending Score', color: '#94a3b8' },
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
    },
  };

  return (
    <div className="h-full w-full min-h-[350px]">
      <Scatter data={chartData} options={options} />
    </div>
  );
};

export default ClusterGraph;

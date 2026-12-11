
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';

import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const MonthlyApplicationsChart = ({ monthlyStats = [] }) => {
  const monthLabels = [];
  const monthValues = [];

  // Last six months data
  const now = new Date();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - offset,
      1
    );

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}`;

    const match = monthlyStats.find(
      (item) => item.month === key
    );

    monthLabels.push(
      date.toLocaleDateString('en-US', {
        month: 'short',
      })
    );

    monthValues.push(match?.count || 0);
  }

  const data = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Applications',
        data: monthValues,
        backgroundColor: '#6366f1',
        hoverBackgroundColor: '#4338ca',
        borderRadius: 8,
        maxBarThickness: 34,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#172554',
        padding: 11,
        callbacks: {
          label: (context) =>
            `${context.raw} applications`,
        },
      },
    },

    scales: {
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: '#8791a5',
        },
      },

      y: {
        beginAtZero: true,
        suggestedMax: Math.max(3, ...monthValues),
        ticks: {
          precision: 0,
          stepSize: 1,
          color: '#8791a5',
        },
        grid: {
          color: '#eef0f5',
        },
        border: {
          display: false,
        },
      },
    },
  };

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-header">
        <div>
          <h3>Monthly Applications</h3>
          <p>Your application activity over the last six months</p>
        </div>
      </div>

      <div className="monthly-chart-container">
        <Bar data={data} options={options} />
      </div>
    </section>
  );
};

export default MonthlyApplicationsChart;

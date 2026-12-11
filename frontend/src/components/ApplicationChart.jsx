
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const ApplicationChart = ({ statusCounts = {} }) => {
  const labels = [
    'Applied',
    'Interview',
    'Assessment',
    'Offer',
    'Rejected',
    'Withdrawn',
  ];

  const values = [
    statusCounts.Applied || 0,
    statusCounts.Interview || 0,
    statusCounts.Assessment || 0,
    statusCounts.Offer || 0,
    statusCounts.Rejected || 0,
    statusCounts.Withdrawn || 0,
  ];

  const totalApplications = values.reduce(
    (total, count) => total + count,
    0
  );

  const data = {
    labels,
    datasets: [
      {
        label: 'Applications',
        data: values,
        backgroundColor: [
          '#6366f1',
          '#0ea5e9',
          '#f59e0b',
          '#10b981',
          '#ef4444',
          '#94a3b8',
        ],
        borderColor: '#ffffff',
        borderWidth: 4,
        hoverOffset: 10,
        borderRadius: 5,
        spacing: 2,
      },
    ],
  };

  // Display total count inside doughnut chart
  const centerTextPlugin = {
    id: 'centerText',
    afterDraw(chart) {
      const { ctx, chartArea } = chart;

      if (!chartArea) return;

      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = 'bold 34px Inter, Arial';
      ctx.fillStyle = '#172554';
      ctx.fillText(totalApplications, centerX, centerY - 8);

      ctx.font = '13px Inter, Arial';
      ctx.fillStyle = '#8490a5';
      ctx.fillText('Total Applications', centerX, centerY + 22);

      ctx.restore();
    },
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    animation: {
      animateRotate: true,
      duration: 1000,
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 22,
          color: '#667085',
          font: {
            size: 13,
            family: 'Inter',
          },
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: '#172554',
        padding: 12,
        callbacks: {
          label: (context) =>
            ` ${context.label}: ${context.raw} applications`,
        },
      },
    },
  };

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h3>Application Status</h3>
          <p>Overview of your application progress</p>
        </div>
        <span className="chart-badge">Live Analytics</span>
      </div>

      {totalApplications > 0 ? (
        <div className="chart-container">
          <Doughnut
            data={data}
            options={options}
            plugins={[centerTextPlugin]}
          />
        </div>
      ) : (
        <div className="chart-empty">
          <p>No application data available yet.</p>
        </div>
      )}
    </div>
  );
};

export default ApplicationChart;

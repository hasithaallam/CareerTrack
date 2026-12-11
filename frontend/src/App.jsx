
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import ApplicationChart from './components/ApplicationChart';
import MonthlyApplicationsChart from './components/MonthlyApplicationsChart';

import Login from './pages/Login';
import Register from './pages/Register';
import Applications from './pages/Applications';
import Interviews from './pages/Interviews';
import Settings from './pages/Settings';

import api from './services/api';

const PIPELINE_STAGES = [
  { label: 'Applied', key: 'Applied', color: '#6366f1' },
  { label: 'Assessment', key: 'Assessment', color: '#f59e0b' },
  { label: 'Interview', key: 'Interview', color: '#0ea5e9' },
  { label: 'Offer', key: 'Offer', color: '#10b981' },
  { label: 'Rejected', key: 'Rejected', color: '#ef4444' },
  { label: 'Withdrawn', key: 'Withdrawn', color: '#94a3b8' },
];

const formatDate = (value) => {
  if (!value) return '—';

  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusClass = (status = '') =>
  `status-pill status-${status.toLowerCase()}`;

const Dashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data.data);
        setError('');
      } catch (err) {
        console.error('Dashboard stats error:', err);
        setError(
          err.response?.data?.message ||
            'Unable to load dashboard data. Please refresh the page.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const statusCounts = stats?.statusCounts || {};
  const totalApplications = stats?.totalApplications || 0;
  const recentApplications = stats?.recentApplications || [];

  const statCards = [
    {
      title: 'Total Applications',
      value: totalApplications,
      icon: '▦',
      className: 'total',
    },
    {
      title: 'Interviews',
      value: stats?.interviews || 0,
      icon: '▣',
      className: 'interviews',
    },
    {
      title: 'Offers',
      value: stats?.offers || 0,
      icon: '✦',
      className: 'offers',
    },
    {
      title: 'Rejected',
      value: stats?.rejected || 0,
      icon: '↘',
      className: 'rejected',
    },
    {
      title: 'Offer Rate',
      value: `${stats?.successRate || 0}%`,
      icon: '％',
      className: 'success',
    },
  ];

  return (
    <div className="dashboard-overview">
      {/* Welcome Banner */}
      <section className="dashboard-welcome">
        <div>
          <h1>Welcome to CareerTrack 👋</h1>
          <p>
            Here is your job search overview.
            Keep moving towards your next opportunity.
          </p>
        </div>

        <div className="dashboard-welcome-date">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </div>
      </section>

      {/* Quick Action */}
      <div className="dashboard-actions">
        <button
          className="dashboard-primary-button"
          onClick={() => navigate('/applications')}
        >
          <span>＋</span> Add Application
        </button>
      </div>

      {loading ? (
        <div className="dashboard-loading">
          Loading your dashboard...
        </div>
      ) : error ? (
        <div className="dashboard-error">{error}</div>
      ) : (
        <>
          {/* Statistics Cards */}
          <section className="dashboard-stats">
            {statCards.map((card) => (
              <article
                className={`stat-card ${card.className}`}
                key={card.title}
              >
                <div className="stat-card-icon">{card.icon}</div>
                <span>{card.title}</span>
                <h2>{card.value}</h2>
              </article>
            ))}
          </section>

          {/* Analytics Charts */}
          <section className="dashboard-analytics">
            <ApplicationChart statusCounts={statusCounts} />

            <MonthlyApplicationsChart
              monthlyStats={stats?.monthlyStats || []}
            />
          </section>

          {/* Pipeline and Recent Applications */}
          <section className="dashboard-grid">
            {/* Application Pipeline */}
            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <h3>Application Pipeline</h3>
                  <p>
                    Track your progress across each stage
                  </p>
                </div>
              </div>

              <div className="pipeline-list">
                {PIPELINE_STAGES.map((stage) => {
                  const count = statusCounts[stage.key] || 0;

                  const percentage =
                    totalApplications > 0
                      ? (count / totalApplications) * 100
                      : 0;

                  return (
                    <div
                      className="pipeline-row"
                      key={stage.key}
                    >
                      <span className="pipeline-label">
                        {stage.label}
                      </span>

                      <div className="pipeline-track">
                        <div
                          className="pipeline-fill"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: stage.color,
                            minWidth: count > 0 ? '7px' : '0',
                          }}
                        />
                      </div>

                      <span className="pipeline-count">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <h3>Recent Applications</h3>
                  <p>
                    Your five latest tracked opportunities
                  </p>
                </div>

                <button
                  className="dashboard-view-all"
                  onClick={() => navigate('/applications')}
                >
                  View all
                </button>
              </div>

              {recentApplications.length > 0 ? (
                <div className="recent-table-wrap">
                  <table className="recent-table">
                    <thead>
                      <tr>
                        <th>Company / Role</th>
                        <th>Status</th>
                        <th>Applied</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentApplications.map((application) => (
                        <tr key={application._id}>
                          <td>
                            <div className="recent-company">
                              {application.company}
                            </div>
                            <div>{application.role}</div>
                          </td>

                          <td>
                            <span
                              className={getStatusClass(
                                application.status
                              )}
                            >
                              {application.status}
                            </span>
                          </td>

                          <td>
                            {formatDate(application.appliedDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="dashboard-empty">
                  No applications yet. Add your first application
                  to get started.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              <Route
                path="/applications"
                element={<Applications />}
              />

              <Route
                path="/interviews"
                element={<Interviews />}
              />

              <Route
                path="/settings"
                element={<Settings />}
              />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;


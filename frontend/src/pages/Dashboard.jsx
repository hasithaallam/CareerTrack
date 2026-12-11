import { useEffect, useState } from 'react';
import api from '../services/api';
import ApplicationChart from '../components/ApplicationChart';
import MonthlyApplicationsChart from '../components/MonthlyApplicationsChart';

const statusColors = {
  Applied: '#3b82f6',
  Interview: '#8b5cf6',
  Assessment: '#f59e0b',
  Offer: '#22c55e',
  Rejected: '#ef4444',
  Withdrawn: '#64748b',
};

const formatDate = (date) => {
  if (!date) return 'Date not available';

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadDashboard = async () => {
      try {
        const response = await api.get('/dashboard/stats');

        if (isActive) {
          setDashboard(response.data.data);
          setError('');
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              'Unable to load dashboard data. Please try again.'
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isActive = false;
    };
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/dashboard/stats');

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.message}>Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div style={styles.message}>
        <p>{error}</p>
        <button style={styles.button} onClick={fetchDashboard}>
          Retry
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const statusCounts = dashboard.statusCounts || {};

  const statusEntries = Object.entries(statusCounts);
  const total = dashboard.totalApplications || 0;

  const upcomingInterviews = dashboard.upcomingInterviews || [];
  const recentApplications = dashboard.recentApplications || [];

  const statCards = [
    {
      title: 'Total Applications',
      value: dashboard.totalApplications || 0,
      color: '#3b82f6',
      icon: '📄',
    },
    {
      title: 'Applied',
      value: dashboard.applied ?? statusCounts.Applied ?? 0,
      color: '#0ea5e9',
      icon: '📨',
    },
    {
      title: 'Interviews',
      value: dashboard.interviews || 0,
      color: '#8b5cf6',
      icon: '🎯',
    },
    {
      title: 'Offers',
      value: dashboard.offers || 0,
      color: '#22c55e',
      icon: '🏆',
    },
    {
      title: 'Assessments',
      value: dashboard.assessments || 0,
      color: '#f59e0b',
      icon: '📝',
    },
    {
      title: 'Rejected',
      value: dashboard.rejected || 0,
      color: '#ef4444',
      icon: '📉',
    },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Dashboard</h1>
          <p style={styles.subtitle}>
            Track your job applications and interview progress.
          </p>
        </div>

        <button style={styles.button} onClick={fetchDashboard}>
          ↻ Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        {statCards.map((card) => (
          <div key={card.title} style={styles.statCard}>
            <div style={styles.statTop}>
              <span style={styles.statTitle}>{card.title}</span>
              <span style={styles.statIcon}>{card.icon}</span>
            </div>

            <h2 style={{ ...styles.statValue, color: card.color }}>
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Analytics Charts */}
      <section style={styles.chartsGrid}>
        <ApplicationChart statusCounts={statusCounts} />
        <MonthlyApplicationsChart monthlyStats={dashboard.monthlyStats || []} />
      </section>

      {/* Offer Conversion */}
      <div style={styles.conversionCard}>
        <div>
          <h3 style={styles.sectionTitle}>Offer Conversion Rate</h3>
          <p style={styles.subtitle}>
            Percentage of applications resulting in offers
          </p>
        </div>

        <strong style={styles.conversionValue}>
          {dashboard.successRate || 0}%
        </strong>
      </div>

      {/* Status Distribution */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Application Status Distribution</h2>

        {statusEntries.length === 0 ? (
          <p style={styles.empty}>No application statistics available.</p>
        ) : (
          statusEntries.map(([status, count]) => {
            const percentage = total
              ? (count / total) * 100
              : 0;

            return (
              <div key={status} style={styles.statusRow}>
                <div style={styles.statusInfo}>
                  <span>{status}</span>
                  <strong>{count}</strong>
                </div>

                <div style={styles.progressBackground}>
                  <div
                    style={{
                      ...styles.progressBar,
                      width: `${percentage}%`,
                      backgroundColor:
                        statusColors[status] || '#64748b',
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Recent Applications */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Applications</h2>

        {recentApplications.length === 0 ? (
          <p style={styles.empty}>No applications added yet.</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Applied Date</th>
                </tr>
              </thead>

              <tbody>
                {recentApplications.map((application) => (
                  <tr key={application._id}>
                    <td style={styles.td}>
                      {application.company}
                    </td>
                    <td style={styles.td}>
                      {application.role}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          color:
                            statusColors[application.status] ||
                            '#64748b',
                          backgroundColor: `${
                            statusColors[application.status] ||
                            '#64748b'
                          }18`,
                        }}
                      >
                        {application.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {formatDate(application.appliedDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Upcoming Interviews */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Upcoming Interviews</h2>

        {upcomingInterviews.length === 0 ? (
          <p style={styles.empty}>No upcoming interviews scheduled.</p>
        ) : (
          <div style={styles.interviewGrid}>
            {upcomingInterviews.map((interview) => {
              const application =
                interview.applicationId || interview.application;

              const interviewDate =
                interview.scheduledAt || interview.interviewDate;

              return (
                <div key={interview._id} style={styles.interviewCard}>
                  <h3 style={styles.companyName}>
                    {interview.company ||
                      application?.company ||
                      'Company'}
                  </h3>

                  <p style={styles.interviewRole}>
                    {interview.role ||
                      application?.role ||
                      'Interview'}
                  </p>

                  <p style={styles.interviewDetail}>
                    📅 {formatDate(interviewDate)}
                  </p>

                  <p style={styles.interviewDetail}>
                    🎯 {interview.round || 'Interview Round'}
                  </p>

                  <p style={styles.interviewDetail}>
                    💻 {interview.mode || interview.interviewType || 'Online'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    width: '100%',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '28px',
  },
  heading: {
    fontSize: '28px',
    margin: '0 0 8px',
    color: 'var(--text-primary, #1e293b)',
  },
  subtitle: {
    color: 'var(--text-secondary, #64748b)',
    margin: 0,
    fontSize: '14px',
  },
  button: {
    padding: '10px 18px',
    border: 'none',
    borderRadius: '8px',
    background: '#2563eb',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '16px',
    marginBottom: '22px',
  },
  statCard: {
    padding: '20px',
    borderRadius: '12px',
    background: 'var(--card-bg, #fff)',
    border: '1px solid var(--border-color, #e2e8f0)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  statTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statTitle: {
    color: 'var(--text-secondary, #64748b)',
    fontSize: '13px',
  },
  statIcon: {
    fontSize: '22px',
  },
  statValue: {
    fontSize: '30px',
    margin: '18px 0 0',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
    gap: '20px',
    alignItems: 'stretch',
    marginBottom: '22px',
    minWidth: 0,
  },
  conversionCard: {
    padding: '22px',
    background: 'var(--card-bg, #fff)',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '22px',
  },
  conversionValue: {
    color: '#16a34a',
    fontSize: '30px',
  },
  section: {
    background: 'var(--card-bg, #fff)',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderRadius: '12px',
    padding: '22px',
    marginBottom: '22px',
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: '18px',
    color: 'var(--text-primary, #1e293b)',
    margin: '0 0 20px',
  },
  statusRow: {
    marginBottom: '17px',
  },
  statusInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
    fontSize: '14px',
  },
  progressBackground: {
    width: '100%',
    height: '9px',
    background: '#e2e8f0',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: '20px',
    transition: 'width 0.3s ease',
  },
  tableWrapper: {
    width: '100%',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    minWidth: '550px',
  },
  th: {
    padding: '13px',
    background: 'var(--table-header-bg, #f8fafc)',
    color: 'var(--text-secondary, #64748b)',
    fontSize: '13px',
    borderBottom: '1px solid var(--border-color, #e2e8f0)',
  },
  td: {
    padding: '14px 13px',
    fontSize: '14px',
    color: 'var(--text-primary, #334155)',
    borderBottom: '1px solid var(--border-color, #e2e8f0)',
  },
  badge: {
    padding: '5px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
  interviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '14px',
  },
  interviewCard: {
    padding: '18px',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderRadius: '10px',
  },
  companyName: {
    fontSize: '16px',
    margin: '0 0 6px',
    color: 'var(--text-primary, #1e293b)',
  },
  interviewRole: {
    color: 'var(--text-secondary, #64748b)',
    fontSize: '14px',
    marginBottom: '15px',
  },
  interviewDetail: {
    fontSize: '13px',
    color: 'var(--text-secondary, #64748b)',
    margin: '9px 0',
  },
  empty: {
    color: 'var(--text-secondary, #64748b)',
    fontSize: '14px',
  },
  message: {
    padding: '40px 24px',
    textAlign: 'center',
    color: 'var(--text-secondary, #64748b)',
  },
};

export default Dashboard;

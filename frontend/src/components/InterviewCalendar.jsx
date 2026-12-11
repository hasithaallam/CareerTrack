import { useCallback, useEffect, useMemo, useState } from 'react';
import interviewService from '../services/interviewService';
import api from '../services/api';
import notificationService from '../services/notificationService';
import './InterviewCalendar.css';

const today = new Date();

const emptyForm = {
  company: '',
  role: '',
  application: '',
  interviewDate: '',
  interviewTime: '10:00 AM',
  interviewType: 'Online',
  meetingLink: '',
  location: '',
  round: 'Technical Round',
  status: 'Scheduled',
  notes: '',
};

const startOfWeek = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - result.getDay());
  return result;
};

const dateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseTime = (value = '') => {
  const match = value.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)/i);

  if (!match) return 10 * 60;

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

const formatTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
};

const formatDate = (date, options) =>
  date.toLocaleDateString('en-IN', options);

function InterviewCalendar() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleDate, setVisibleDate] = useState(today);
  const [view, setView] = useState('Week');
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingReminderId, setTestingReminderId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchInterviews = useCallback(async () => {
    try {
      const response = await interviewService.getAll();
      setInterviews(response.interviews || []);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load interviews.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadInitialData = async () => {
      try {
        const [interviewResult, applicationResult] =
          await Promise.allSettled([
            interviewService.getAll(),
            api.get('/applications'),
          ]);

        if (!isActive) return;

        if (interviewResult.status === 'fulfilled') {
          setInterviews(interviewResult.value.interviews || []);
          setError('');
        } else {
          setError(
            interviewResult.reason?.response?.data?.message ||
              'Unable to load interviews.'
          );
        }

        if (applicationResult.status === 'fulfilled') {
          setApplications(applicationResult.value.data.data || []);
        } else {
          setApplications([]);
          console.error(
            'Unable to load applications:',
            applicationResult.reason
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      isActive = false;
    };
  }, []);

  const weekDays = useMemo(() => {
    const start = startOfWeek(visibleDate);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [visibleDate]);

  const visibleDays = view === 'Day' ? [selectedDate] : weekDays;

  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      if (filter === 'All') return true;
      return item.interviewType === filter;
    });
  }, [interviews, filter]);

  const upcomingCount = interviews.filter(
    (item) =>
      item.status === 'Scheduled' &&
      new Date(item.interviewDate) >=
        new Date(new Date().setHours(0, 0, 0, 0))
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === 'Completed'
  ).length;

  const cancelledCount = interviews.filter(
    (item) => item.status === 'Cancelled'
  ).length;

  const monthDates = useMemo(() => {
    const first = new Date(
      visibleDate.getFullYear(),
      visibleDate.getMonth(),
      1
    );

    const offset = first.getDay();

    const daysInMonth = new Date(
      visibleDate.getFullYear(),
      visibleDate.getMonth() + 1,
      0
    ).getDate();

    return Array.from(
      { length: Math.ceil((offset + daysInMonth) / 7) * 7 },
      (_, i) =>
        new Date(
          visibleDate.getFullYear(),
          visibleDate.getMonth(),
          i - offset + 1
        )
    );
  }, [visibleDate]);

  const getEventsForDate = (date) =>
    filteredInterviews
      .filter(
        (item) =>
          dateKey(new Date(item.interviewDate)) === dateKey(date)
      )
      .sort(
        (a, b) =>
          parseTime(a.interviewTime) - parseTime(b.interviewTime)
      );

  const moveCalendar = (direction) => {
    const next = new Date(visibleDate);

    if (view === 'Month') {
      next.setMonth(next.getMonth() + direction);
    } else if (view === 'Day') {
      next.setDate(next.getDate() + direction);
      setSelectedDate(next);
    } else {
      next.setDate(next.getDate() + direction * 7);
    }

    setVisibleDate(next);
  };

  const openNewMeeting = () => {
    setForm({
      ...emptyForm,
      interviewDate: dateKey(selectedDate),
    });

    setEditingId(null);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEditMeeting = (item) => {
    setEditingId(item._id);

    setForm({
      company: item.company || '',
      role: item.role || '',
      application: item.application?._id || item.application || '',
      interviewDate: dateKey(new Date(item.interviewDate)),
      interviewTime: item.interviewTime || '10:00 AM',
      interviewType: item.interviewType || 'Online',
      meetingLink: item.meetingLink || '',
      location: item.location || '',
      round: item.round || 'Technical Round',
      status: item.status || 'Scheduled',
      notes: item.notes || '',
    });

    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'application') {
      const selectedApplication = applications.find(
        (application) => application._id === value
      );

      setForm((previous) => ({
        ...previous,
        application: value,
        ...(selectedApplication
          ? {
              company: selectedApplication.company || '',
              role: selectedApplication.role || '',
            }
          : {}),
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const payload = {
        ...form,
        application: form.application || null,
        interviewDate: new Date(
          `${form.interviewDate}T00:00:00`
        ).toISOString(),
      };

      if (editingId) {
        await interviewService.update(editingId, payload);
        setSuccess('Interview updated successfully.');
      } else {
        await interviewService.create(payload);
        setSuccess('Interview scheduled successfully.');
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchInterviews();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save interview.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview?')) return;

    try {
      await interviewService.delete(id);
      setSuccess('Interview deleted successfully.');
      await fetchInterviews();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete interview.'
      );
    }
  };

  // Create a one-minute test reminder
  const handleTestReminder = async (interviewId) => {
    try {
      setTestingReminderId(interviewId);
      setError('');
      setSuccess('');

      const response =
        await notificationService.createTestReminder(interviewId);

      setSuccess(
        response.message ||
          'Test reminder scheduled. Check your notifications shortly.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to schedule test reminder.'
      );
    } finally {
      setTestingReminderId(null);
    }
  };

  const calendarTitle =
    view === 'Month'
      ? formatDate(visibleDate, {
          month: 'long',
          year: 'numeric',
        })
      : view === 'Day'
        ? formatDate(selectedDate, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : `${formatDate(weekDays[0], {
            day: 'numeric',
            month: 'short',
          })} – ${formatDate(weekDays[6], {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}`;

  const timeSlots = Array.from(
    { length: 11 },
    (_, i) => (8 + i) * 60
  );

  return (
    <div className="interview-calendar-page">
      <header className="ic-header">
        <div>
          <div className="ic-eyebrow">CAREERTRACK / SCHEDULE</div>
          <h1>Interview Calendar</h1>
          <p>
            Schedule, organize and stay prepared for every opportunity.
          </p>
        </div>

        <button
          className="ic-primary-button"
          onClick={openNewMeeting}
        >
          <span>＋</span> New Meeting
        </button>
      </header>

      {error && <div className="ic-alert ic-error">{error}</div>}
      {success && <div className="ic-alert ic-success">{success}</div>}

      <section className="ic-stats">
        <article className="ic-stat">
          <span className="ic-stat-icon purple">▣</span>
          <div>
            <p>Total Interviews</p>
            <strong>{interviews.length}</strong>
          </div>
        </article>

        <article className="ic-stat">
          <span className="ic-stat-icon blue">◷</span>
          <div>
            <p>Upcoming</p>
            <strong>{upcomingCount}</strong>
          </div>
        </article>

        <article className="ic-stat">
          <span className="ic-stat-icon green">✓</span>
          <div>
            <p>Completed</p>
            <strong>{completedCount}</strong>
          </div>
        </article>

        <article className="ic-stat">
          <span className="ic-stat-icon red">×</span>
          <div>
            <p>Cancelled</p>
            <strong>{cancelledCount}</strong>
          </div>
        </article>
      </section>

      <div className="ic-workspace">
        <aside className="ic-sidebar">
          <div className="ic-mini-calendar">
            <div className="ic-mini-heading">
              <strong>
                {formatDate(visibleDate, {
                  month: 'long',
                  year: 'numeric',
                })}
              </strong>

              <div>
                <button onClick={() => moveCalendar(-1)}>‹</button>
                <button onClick={() => moveCalendar(1)}>›</button>
              </div>
            </div>

            <div className="ic-mini-grid">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(
                (day, i) => (
                  <span
                    className="ic-mini-weekday"
                    key={`${day}-${i}`}
                  >
                    {day}
                  </span>
                )
              )}

              {monthDates.map((date, index) => {
                const selected =
                  dateKey(date) === dateKey(selectedDate);

                const sameMonth =
                  date.getMonth() === visibleDate.getMonth();

                const hasEvents =
                  getEventsForDate(date).length > 0;

                return (
                  <button
                    key={index}
                    className={`ic-mini-day ${
                      selected ? 'selected' : ''
                    } ${!sameMonth ? 'muted' : ''} ${
                      hasEvents ? 'has-event' : ''
                    }`}
                    onClick={() => {
                      setSelectedDate(date);
                      setVisibleDate(date);
                      setView('Day');
                    }}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ic-filter-panel">
            <h3>Interview Type</h3>

            {['All', 'Online', 'Offline'].map((type) => (
              <button
                key={type}
                className={`ic-filter-option ${
                  filter === type ? 'active' : ''
                }`}
                onClick={() => setFilter(type)}
              >
                <span
                  className={`ic-filter-dot ${type.toLowerCase()}`}
                />

                {type === 'All' ? 'All Interviews' : type}

                <span className="ic-filter-check">
                  {filter === type ? '✓' : ''}
                </span>
              </button>
            ))}
          </div>

          <div className="ic-sidebar-summary">
            <span className="ic-summary-icon">✦</span>
            <h3>Stay prepared</h3>
            <p>
              Keep your interview schedule updated and be ready for
              your next opportunity.
            </p>
            <button onClick={openNewMeeting}>
              Add an interview →
            </button>
          </div>
        </aside>

        <main className="ic-calendar-main">
          <div className="ic-calendar-toolbar">
            <div className="ic-month-navigation">
              <button
                onClick={() => moveCalendar(-1)}
                aria-label="Previous"
              >
                ‹
              </button>

              <button
                onClick={() => {
                  setVisibleDate(today);
                  setSelectedDate(today);
                }}
                className="ic-today-button"
              >
                Today
              </button>

              <button
                onClick={() => moveCalendar(1)}
                aria-label="Next"
              >
                ›
              </button>

              <h2>{calendarTitle}</h2>
            </div>

            <div className="ic-view-switch">
              {['Day', 'Week', 'Month'].map((item) => (
                <button
                  key={item}
                  className={view === item ? 'active' : ''}
                  onClick={() => setView(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="ic-loading">
              Loading your interview calendar...
            </div>
          ) : view === 'Month' ? (
            <div className="ic-month-view">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                (day) => (
                  <div className="ic-month-weekday" key={day}>
                    {day}
                  </div>
                )
              )}

              {monthDates.map((date, index) => {
                const events = getEventsForDate(date);

                return (
                  <button
                    key={index}
                    className={`ic-month-cell ${
                      date.getMonth() !== visibleDate.getMonth()
                        ? 'outside'
                        : ''
                    } ${
                      dateKey(date) === dateKey(selectedDate)
                        ? 'chosen'
                        : ''
                    }`}
                    onClick={() => {
                      setSelectedDate(date);
                      setView('Day');
                    }}
                  >
                    <span>{date.getDate()}</span>

                    {events.slice(0, 2).map((item) => (
                      <small key={item._id}>
                        {item.company}
                      </small>
                    ))}

                    {events.length > 2 && (
                      <small>+{events.length - 2} more</small>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="ic-week-calendar">
              <div className="ic-time-column">
                <div className="ic-time-header">GMT+5:30</div>

                {timeSlots.map((slot) => (
                  <div className="ic-time-label" key={slot}>
                    {formatTime(slot)}
                  </div>
                ))}
              </div>

              <div className="ic-days-area">
                <div className="ic-days-header">
                  {visibleDays.map((date) => (
                    <button
                      key={dateKey(date)}
                      className={`ic-day-heading ${
                        dateKey(date) === dateKey(today)
                          ? 'today'
                          : ''
                      }`}
                      onClick={() => {
                        setSelectedDate(date);
                        setView('Day');
                      }}
                    >
                      <span>
                        {formatDate(date, { weekday: 'short' })}
                      </span>

                      <strong>{date.getDate()}</strong>
                    </button>
                  ))}
                </div>

                <div
                  className="ic-day-columns"
                  style={{ '--day-count': visibleDays.length }}
                >
                  {visibleDays.map((date) => (
                    <div
                      className="ic-day-column"
                      key={dateKey(date)}
                    >
                      {timeSlots.map((slot) => (
                        <div
                          className="ic-hour-line"
                          key={slot}
                        />
                      ))}

                      {getEventsForDate(date).map((item) => {
                        const minutes = parseTime(item.interviewTime);
                        const top = ((minutes - 480) / 60) * 76;

                        return (
                          <article
                            key={item._id}
                            className={`ic-event-card ${item.status.toLowerCase()}`}
                            style={{
                              top: `${Math.max(3, top)}px`,
                              minHeight: '68px',
                            }}
                          >
                            <strong>{item.company}</strong>
                            <span>{item.role}</span>

                            <small>
                              {item.interviewTime} · {item.round}
                            </small>

                            <div className="ic-event-actions">
                              {item.status === 'Scheduled' && (
                                <button
                                  onClick={() =>
                                    handleTestReminder(item._id)
                                  }
                                  title="Test Reminder"
                                  aria-label="Test Reminder"
                                  disabled={
                                    testingReminderId === item._id
                                  }
                                >
                                  {testingReminderId === item._id
                                    ? '...'
                                    : '⏱'}
                                </button>
                              )}

                              <button
                                onClick={() => openEditMeeting(item)}
                                title="Edit"
                              >
                                ✎
                              </button>

                              <button
                                onClick={() => handleDelete(item._id)}
                                title="Delete"
                              >
                                ×
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!loading && filteredInterviews.length === 0 && (
            <div className="ic-no-events">
              <span>▦</span>
              <strong>No interviews found</strong>
              <p>
                There are no interviews matching this view and filter.
              </p>
              <button onClick={openNewMeeting}>
                Schedule an interview
              </button>
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div
          className="ic-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="ic-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ic-modal-header">
              <div>
                <span>CAREERTRACK / INTERVIEWS</span>
                <h2>
                  {editingId
                    ? 'Edit Interview'
                    : 'Schedule New Interview'}
                </h2>
              </div>

              <button onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ic-modal-grid">
                <label className="ic-modal-full">
                  Link Job Application (optional)
                  <select
                    name="application"
                    value={form.application}
                    onChange={handleChange}
                  >
                    <option value="">No linked application</option>
                    {applications.map((application) => (
                      <option key={application._id} value={application._id}>
                        {application.company} — {application.role}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Company Name *
                  <input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="e.g. Google"
                    required
                  />
                </label>

                <label>
                  Job Role *
                  <input
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="e.g. Software Engineer"
                    required
                  />
                </label>

                <label>
                  Interview Date *
                  <input
                    type="date"
                    name="interviewDate"
                    value={form.interviewDate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Interview Time *
                  <input
                    name="interviewTime"
                    value={form.interviewTime}
                    onChange={handleChange}
                    placeholder="10:30 AM"
                    required
                  />
                </label>

                <label>
                  Interview Type *
                  <select
                    name="interviewType"
                    value={form.interviewType}
                    onChange={handleChange}
                  >
                    <option>Online</option>
                    <option>Offline</option>
                  </select>
                </label>

                <label>
                  Interview Round
                  <input
                    name="round"
                    value={form.round}
                    onChange={handleChange}
                    placeholder="Technical Round 1"
                  />
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Scheduled</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </label>

                <label>
                  Meeting Link
                  <input
                    type="url"
                    name="meetingLink"
                    value={form.meetingLink}
                    onChange={handleChange}
                    placeholder="https://meet.google.com/..."
                  />
                </label>

                <label className="ic-modal-full">
                  Location
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Office address or venue"
                  />
                </label>

                <label className="ic-modal-full">
                  Notes
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Add your preparation notes..."
                  />
                </label>
              </div>

              {error && (
                <div className="ic-alert ic-error">{error}</div>
              )}

              <div className="ic-modal-actions">
                <button
                  type="button"
                  className="ic-secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ic-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Create Meeting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default InterviewCalendar;


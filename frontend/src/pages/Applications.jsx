import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const PAGE_SIZE = 5;

const initialForm = {
  company: '',
  role: '',
  location: '',
  jobType: 'Full-time',
  status: 'Applied',
  salary: '',
  jobUrl: '',
  notes: '',
};

const statuses = [
  'Applied',
  'Interview',
  'Assessment',
  'Offer',
  'Rejected',
  'Withdrawn',
];

const jobTypes = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
  'Remote',
];

const statusColors = {
  Applied: '#64748b',
  Interview: '#2563eb',
  Assessment: '#9333ea',
  Offer: '#16a34a',
  Rejected: '#dc2626',
  Withdrawn: '#78716c',
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(initialForm);

  // Search, filter, sorting and pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const response = await api.get('/applications');
      const data = response.data.data;

      setApplications(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to load applications.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadApplications = async () => {
      try {
        const response = await api.get('/applications');

        if (ignore) return;

        const data = response.data.data;
        setApplications(Array.isArray(data) ? data : []);
        setError('');
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
            err.response?.data?.error ||
            'Failed to load applications.'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      ignore = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        ...form,
        salary: form.salary === '' ? null : Number(form.salary),
        jobUrl: form.jobUrl.trim() || null,
      };

      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
        setSuccess('Application updated successfully.');
      } else {
        await api.post('/applications', payload);
        setSuccess('Application added successfully.');
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchApplications();
      setCurrentPage(1);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setError(
        validationErrors?.map((item) => item.message).join(', ') ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to save application.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (application) => {
    setEditingId(application._id);

    setForm({
      company: application.company || '',
      role: application.role || '',
      location: application.location || '',
      jobType: application.jobType || 'Full-time',
      status: application.status || 'Applied',
      salary: application.salary ?? '',
      jobUrl: application.jobUrl || '',
      notes: application.notes || '',
    });

    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(
      'Are you sure you want to delete this application?'
    )) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await api.delete(`/applications/${id}`);

      setSuccess('Application deleted successfully.');
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to delete application.'
      );
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      setError('');
      setSuccess('');

      await api.put(`/applications/${id}`, {
        status: newStatus,
      });

      setSuccess('Application status updated.');
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to update status.'
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setSuccess('');
  };

  // Search and filter
  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((application) =>
        `${application.company} ${application.role} ${application.location}`
          .toLowerCase()
          .includes(query)
      );
    }

    if (statusFilter !== 'All') {
      result = result.filter(
        (application) => application.status === statusFilter
      );
    }

    if (jobTypeFilter !== 'All') {
      result = result.filter(
        (application) => application.jobType === jobTypeFilter
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }

      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      if (sortBy === 'company') {
        return (a.company || '').localeCompare(b.company || '');
      }

      if (sortBy === 'appliedDate') {
        return new Date(b.appliedDate || 0) - new Date(a.appliedDate || 0);
      }

      return 0;
    });

    return result;
  }, [applications, search, statusFilter, jobTypeFilter, sortBy]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedApplications = filteredApplications.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  if (loading) {
    return <p>Loading applications...</p>;
  }

  return (
    <main className="applications-page">
      <header>
        <h1>My Applications</h1>
        <p>Track and manage all your job applications.</p>
      </header>

      {error && (
        <p role="alert" style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {success && (
        <p role="status" style={{ color: 'green' }}>
          {success}
        </p>
      )}

      {/* Application Form */}
      <section>
        <h2>
          {editingId ? 'Edit Application' : 'Add New Application'}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            name="company"
            placeholder="Company Name"
            value={form.company}
            onChange={handleChange}
            required
          />

          <input
            name="role"
            placeholder="Job Role"
            value={form.role}
            onChange={handleChange}
            required
          />

          <input
            name="location"
            placeholder="Location"
            value={form.location}
            onChange={handleChange}
          />

          <select
            name="jobType"
            value={form.jobType}
            onChange={handleChange}
          >
            {jobTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <input
            name="salary"
            type="number"
            min="0"
            placeholder="Salary"
            value={form.salary}
            onChange={handleChange}
          />

          <input
            name="jobUrl"
            type="url"
            placeholder="Job URL"
            value={form.jobUrl}
            onChange={handleChange}
          />

          <textarea
            name="notes"
            placeholder="Notes"
            value={form.notes}
            onChange={handleChange}
          />

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Application'
                : 'Add Application'}
          </button>

          {editingId && (
            <button type="button" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* Applications List */}
      <section>
        <h2>Application List ({filteredApplications.length})</h2>

        {/* Search and Filters */}
        <div className="application-filters">
          <input
            type="search"
            placeholder="Search company, role or location..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={jobTypeFilter}
            onChange={(e) => {
              setJobTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Job Types</option>
            {jobTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="company">Company A–Z</option>
            <option value="appliedDate">Applied Date</option>
          </select>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {/* Application Cards */}
        {paginatedApplications.length === 0 ? (
          <p>No applications found.</p>
        ) : (
          paginatedApplications.map((application) => (
            <article
              key={application._id}
              className="application-card"
            >
              <h3>{application.company}</h3>

              <p>{application.role}</p>
              <p>{application.location || 'Location not specified'}</p>
              <p>Type: {application.jobType}</p>

              <p>
                Status:{' '}
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    color: '#fff',
                    backgroundColor:
                      statusColors[application.status] || '#64748b',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  {application.status}
                </span>
              </p>

              <label>
                Change Status:{' '}
                <select
                  value={application.status}
                  onChange={(e) =>
                    handleStatusChange(
                      application._id,
                      e.target.value
                    )
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              {application.salary != null && (
                <p>Salary: {application.salary}</p>
              )}

              {application.jobUrl && (
                <p>
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Job
                  </a>
                </p>
              )}

              <button onClick={() => handleEdit(application)}>
                Edit
              </button>

              <button onClick={() => handleDelete(application._id)}>
                Delete
              </button>
            </article>
          ))
        )}

        {/* Pagination */}
        {filteredApplications.length > PAGE_SIZE && (
          <div className="application-pagination">
            <button
              disabled={safePage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Previous
            </button>

            <span>
              Page {safePage} of {totalPages}
            </span>

            <button
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default Applications;

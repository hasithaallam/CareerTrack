
import { useEffect, useState } from 'react';
import api from '../services/api';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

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

  const [form, setForm] = useState(initialForm);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        salary: form.salary === '' ? null : Number(form.salary),
      };

      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
      } else {
        await api.post('/applications', payload);
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save application');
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

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }

    try {
      await api.delete(`/applications/${id}`);
      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete application');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  if (loading) return <p>Loading applications...</p>;

  return (
    <main className="applications-page">
      <h1>My Applications</h1>
      <p>Track and manage all your job applications.</p>

      {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}

      <section>
        <h2>{editingId ? 'Edit Application' : 'Add New Application'}</h2>

        <form onSubmit={handleSubmit}>
          <input name="company" placeholder="Company Name" value={form.company} onChange={handleChange} required />
          <input name="role" placeholder="Job Role" value={form.role} onChange={handleChange} required />
          <input name="location" placeholder="Location" value={form.location} onChange={handleChange} />

          <select name="jobType" value={form.jobType} onChange={handleChange}>
            {['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'].map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select name="status" value={form.status} onChange={handleChange}>
            {['Applied', 'Interview', 'Assessment', 'Offer', 'Rejected', 'Withdrawn'].map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <input name="salary" type="number" min="0" placeholder="Salary" value={form.salary} onChange={handleChange} />
          <input name="jobUrl" type="url" placeholder="Job URL" value={form.jobUrl} onChange={handleChange} />
          <textarea name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />

          <button type="submit">
            {editingId ? 'Update Application' : 'Add Application'}
          </button>

          {editingId && (
            <button type="button" onClick={cancelEdit}>Cancel</button>
          )}
        </form>
      </section>

      <section>
        <h2>Application List ({applications.length})</h2>

        {applications.length === 0 ? (
          <p>No applications found. Add your first application!</p>
        ) : (
          applications.map((application) => (
            <article key={application._id}>
              <h3>{application.company}</h3>
              <p>{application.role}</p>
              <p>{application.location}</p>
              <p>Status: {application.status}</p>
              <p>Type: {application.jobType}</p>

              <button onClick={() => handleEdit(application)}>Edit</button>
              <button onClick={() => handleDelete(application._id)}>Delete</button>
            </article>
          ))
        )}
      </section>
    </main>
  );
};

export default Applications;

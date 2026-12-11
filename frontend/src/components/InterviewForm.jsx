
function InterviewForm({
  form,
  applications,
  editingId,
  saving,
  error,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <div
      className="ic-modal-overlay"
      onClick={onCancel}
    >
      <div
        className="ic-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="ic-modal-header">
          <div>
            <span>CAREERTRACK / INTERVIEWS</span>
            <h2>{editingId ? 'Edit Interview' : 'Schedule New Interview'}</h2>
          </div>
          <button type="button" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="ic-modal-grid">
            <label className="ic-modal-full">
              Link Job Application (optional)
              <select
                name="application"
                value={form.application}
                onChange={onChange}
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
              <input name="company" value={form.company} onChange={onChange} required />
            </label>

            <label>
              Job Role *
              <input name="role" value={form.role} onChange={onChange} required />
            </label>

            <label>
              Interview Date *
              <input type="date" name="interviewDate" value={form.interviewDate} onChange={onChange} required />
            </label>

            <label>
              Interview Time *
              <input type="time" name="interviewTime" value={form.interviewTime} onChange={onChange} required />
            </label>

            <label>
              Duration (minutes) *
              <input type="number" name="duration" min="1" value={form.duration} onChange={onChange} required />
            </label>

            <label>
              Interview Mode *
              <select name="interviewType" value={form.interviewType} onChange={onChange}>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </label>

            <label>
              Interview Round
              <input name="round" value={form.round} onChange={onChange} />
            </label>

            <label>
              Status
              <select name="status" value={form.status} onChange={onChange}>
                <option>Scheduled</option>
                <option>Completed</option>
                <option>Cancelled</option>
                <option>Rescheduled</option>
              </select>
            </label>

            <label>
              Meeting Link
              <input type="url" name="meetingLink" value={form.meetingLink} onChange={onChange} placeholder="https://meet.google.com/..." />
            </label>

            <label>
              Location
              <input name="location" value={form.location} onChange={onChange} placeholder="Office address or venue" />
            </label>

            <label className="ic-modal-full">
              Notes
              <textarea name="notes" value={form.notes} onChange={onChange} rows="3" />
            </label>
          </div>

          {error && <div className="ic-alert ic-error">{error}</div>}

          <div className="ic-modal-actions">
            <button type="button" className="ic-secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="ic-primary-button" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Meeting'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default InterviewForm;

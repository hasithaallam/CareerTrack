
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Settings.css';

const Settings = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });

      setMessage(response.message || 'Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      setError('Logout failed. Please try again.');
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your profile and account preferences.</p>
      </div>

      {message && (
        <div className="settings-success">{message}</div>
      )}

      {error && (
        <div className="settings-error">{error}</div>
      )}

      <section className="settings-card">
        <div className="settings-section-header">
          <div>
            <h2>Profile Information</h2>
            <p>Manage your personal information.</p>
          </div>

          {!isEditing && (
            <button
              className="settings-edit-btn"
              onClick={() => {
                setName(user?.name || '');
                setEmail(user?.email || '');
                setMessage('');
                setError('');
                setIsEditing(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div>
            <h3>{user?.name || 'User'}</h3>
            <p>{user?.email || 'No email available'}</p>
          </div>
        </div>

        {isEditing && (
          <form
            className="settings-form"
            onSubmit={handleUpdateProfile}
          >
            <div className="settings-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="settings-form-actions">
              <button
                type="submit"
                className="settings-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="settings-cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                  setError('');
                }}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="settings-card">
        <h2>Account Management</h2>
        <p>Manage your CareerTrack account session.</p>

        <button
          className="settings-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </section>
    </div>
  );
};

export default Settings;

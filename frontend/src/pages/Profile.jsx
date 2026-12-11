
import { useEffect, useState } from 'react';
import API from '../services/api';

function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    role: '',
    profilePicture: '',
    createdAt: '',
  });

  const [name, setName] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get('/profile');
        const user = response.data.data;

        setProfile(user);
        setName(user.name);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const initials = (profile.name || 'User')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const imageUrl = preview ||
  (profile.profilePicture
    ? `https://stockflow-backend-pyhx.onrender.com${profile.profilePicture}`
    : '');

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    setError('');
    setSuccess('');

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be less than 2 MB.');
      e.target.value = '';
      return;
    }

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setError('Please select an image first.');
      return;
    }

    setError('');
    setSuccess('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('profilePicture', selectedImage);

      const response = await API.post(
        '/profile/upload-picture',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const updatedPicture = response.data.data.profilePicture;

      setProfile((previous) => ({
        ...previous,
        profilePicture: updatedPicture,
      }));

      setSelectedImage(null);
      setPreview('');
      setSuccess('Profile picture uploaded successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to upload image.'
      );
    } finally {
      setUploading(false);
    }
  };
  const handleRemovePicture = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to remove your profile picture?'
  );

  if (!confirmed) return;

  setError('');
  setSuccess('');
  setUploading(true);

  try {
    await API.delete('/profile/profile-picture');

    setProfile((previous) => ({
      ...previous,
      profilePicture: '',
    }));

    setSelectedImage(null);
    setPreview('');

    setSuccess('Profile picture removed successfully!');
  } catch (err) {
    setError(
      err.response?.data?.message || 'Unable to remove profile picture.'
    );
  } finally {
    setUploading(false);
  }
};

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await API.put('/profile', { name });

      const updatedUser = response.data.data;

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      setName(updatedUser.name);

      const storedUser = JSON.parse(
        localStorage.getItem('user') || '{}'
      );

      localStorage.setItem(
        'user',
        JSON.stringify({
          ...storedUser,
          name: updatedUser.name,
        })
      );

      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading profile...</div>;
  }

  return (
    <div className="page-container profile-page">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal account information.</p>
        </div>
      </div>

      {error && <div className="auth-error">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="profile-layout">
        <div className="content-card profile-summary">
          <div className="profile-avatar">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <h2>{profile.name}</h2>
          <p>{profile.email}</p>

          <span className="profile-role">
            {profile.role?.toUpperCase()}
          </span>

          <div className="profile-upload">
            <label htmlFor="profile-image">
              Choose Profile Picture
            </label>

            <input
              id="profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            {selectedImage && (
              <button
                type="button"
                onClick={handleImageUpload}
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Upload Picture'}
              </button>
            )}

            {profile.profilePicture && !selectedImage && (
              <button
                type="button"
                className="remove-picture-button"
                onClick={handleRemovePicture}
                disabled={uploading}
              >
                Remove Picture
              </button>
            )}

            <small>JPG, PNG or WEBP. Maximum size: 2 MB.</small>
          </div>
        </div>

        <div className="content-card profile-details">
          <div className="section-heading">
            <h2>Personal Information</h2>
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="profile-form-group">
              <label>Email Address</label>
              <input type="email" value={profile.email} disabled />
            </div>

            <div className="profile-form-group">
              <label>Account Role</label>
              <input type="text" value={profile.role} disabled />
            </div>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;

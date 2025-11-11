// File: src/pages/ProfilePage.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Mail, KeyRound, Camera } from 'lucide-react';
import Loader from '../components/Loader';

// A reusable input component for our forms
const FormInput = ({ icon, ...props }) => (
  <div className="relative">
    {icon}
    <input {...props} className="w-full bg-gray-800 text-white pl-10 pr-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent" />
  </div>
);

const ProfilePage = () => {
  const { user, updateAccountDetails, changePassword, updateAvatar } = useAuth();
  
  const [profileData, setProfileData] = useState({ fullName: '', email: '' });
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({ fullName: user.fullName, email: user.email });
      setAvatarPreview(user.avatar?.url || `https://ui-avatars.com/api/?name=${user.fullName}&background=ff00ff&color=fff`);
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };
  
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    const toastId = toast.loading("Updating profile...");
    try {
      const result = await updateAccountDetails(profileData);
      if (result.success) {
        toast.success("Profile updated successfully!", { id: toastId });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      toast.error(error.message || "Failed to update profile.", { id: toastId });
    } finally {
      setProfileLoading(false);
    }
  };
  
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    const toastId = toast.loading("Changing password...");
    try {
      const result = await changePassword(passwordData);
       if (result.success) {
        toast.success("Password changed successfully!", { id: toastId });
        setPasswordData({ oldPassword: '', newPassword: '' }); // Clear form
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      toast.error(error.message || "Failed to change password.", { id: toastId });
    } finally {
      setPasswordLoading(false);
    }
  };
  
  const handleAvatarSubmit = async (e) => {
    e.preventDefault();
    if (!avatarFile) {
        toast.error("Please select a new avatar image first.");
        return;
    }
    setAvatarLoading(true);
    const toastId = toast.loading("Updating avatar...");
    const formData = new FormData();
    formData.append('avatar', avatarFile);
    try {
       const result = await updateAvatar(formData);
       if (result.success) {
        toast.success("Avatar updated successfully!", { id: toastId });
        setAvatarFile(null); // Reset file input state
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
       toast.error(error.message || "Failed to update avatar.", { id: toastId });
    } finally {
       setAvatarLoading(false);
    }
  }

  if (!user) {
    return <div className="min-h-screen bg-black flex items-center justify-center"><Loader size="lg" /></div>;
  }

  return (
    <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-5xl font-primary tracking-widest text-center uppercase mb-12">My Profile</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            {/* Avatar Section */}
            <div className="md:col-span-1 flex flex-col items-center bg-gray-900/50 p-6 rounded-lg border border-gray-800">
                <div className="relative group mb-4">
                    <img src={avatarPreview} alt="Avatar" className="w-32 h-32 rounded-full object-cover border-4 border-gray-700 group-hover:border-brand-accent transition-colors" />
                    <label htmlFor="avatar-upload" className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Camera className="text-white" />
                    </label>
                    <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                </div>
                <h2 className="text-xl font-bold">{user.fullName}</h2>
                <p className="text-gray-400">{user.email}</p>
                {avatarFile && (
                    <button onClick={handleAvatarSubmit} disabled={avatarLoading} className="w-full mt-4 bg-brand-accent text-white font-bold py-2 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50">
                        {avatarLoading ? 'Uploading...' : 'Save Avatar'}
                    </button>
                )}
            </div>

            {/* Forms Section */}
            <div className="md:col-span-2 space-y-8">
                 {/* Update Profile Form */}
                <form onSubmit={handleProfileSubmit} className="bg-gray-900/50 p-6 rounded-lg border border-gray-800 space-y-4">
                    <h3 className="text-2xl font-bold mb-4">Account Details</h3>
                    <FormInput icon={<User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />} type="text" name="fullName" value={profileData.fullName} onChange={handleProfileChange} required />
                    <FormInput icon={<Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />} type="email" name="email" value={profileData.email} onChange={handleProfileChange} required />
                    <button type="submit" disabled={profileLoading} className="w-full bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50">
                        {profileLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>

                {/* Change Password Form */}
                <form onSubmit={handlePasswordSubmit} className="bg-gray-900/50 p-6 rounded-lg border border-gray-800 space-y-4">
                     <h3 className="text-2xl font-bold mb-4">Change Password</h3>
                    <FormInput icon={<KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />} type="password" name="oldPassword" placeholder="Current Password" value={passwordData.oldPassword} onChange={handlePasswordChange} required />
                    <FormInput icon={<KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />} type="password" name="newPassword" placeholder="New Password" value={passwordData.newPassword} onChange={handlePasswordChange} required />
                    <button type="submit" disabled={passwordLoading} className="w-full bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all disabled:opacity-50">
                        {passwordLoading ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
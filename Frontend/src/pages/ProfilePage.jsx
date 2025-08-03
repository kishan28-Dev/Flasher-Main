import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Lock, Image as ImageIcon } from 'lucide-react';

const ProfilePage = () => {
    const { user, updateAccountDetails, changeCurrentPassword, updateUserAvatar } = useAuth();
    const [activeTab, setActiveTab] = useState('details');

    // State for forms
    const [details, setDetails] = useState({ fullName: user.fullName, email: user.email });
    const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user.avatar?.url);

    const handleDetailsChange = (e) => setDetails({ ...details, [e.target.name]: e.target.value });
    const handlePasswordChange = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });
    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        setAvatarFile(file);
        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleUpdateDetails = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Updating details...');
        const response = await updateAccountDetails(details);
        if (response.success) {
            toast.success('Details updated successfully!', { id: toastId });
        } else {
            toast.error(response.message || 'Failed to update details.', { id: toastId });
        }
    };
    
    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Changing password...');
        try {
            const response = await changeCurrentPassword(passwords);
             if (response.data.success) {
                toast.success('Password changed successfully!', { id: toastId });
                setPasswords({ oldPassword: '', newPassword: '' });
             } else {
                toast.error(response.data.message || 'Failed to change password.', { id: toastId });
             }
        } catch(error) {
             toast.error(error.response?.data?.message || 'Failed to change password.', { id: toastId });
        }
    };
    
    const handleUpdateAvatar = async (e) => {
        e.preventDefault();
        if (!avatarFile) {
            toast.error('Please select an image first.');
            return;
        }
        const formData = new FormData();
        formData.append('avatar', avatarFile);

        const toastId = toast.loading('Uploading avatar...');
        const response = await updateUserAvatar(formData);
        if (response.success) {
            toast.success('Avatar updated successfully!', { id: toastId });
        } else {
            toast.error(response.message || 'Failed to update avatar.', { id: toastId });
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'details':
                return (
                    <form onSubmit={handleUpdateDetails} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                            <input type="text" name="fullName" value={details.fullName} onChange={handleDetailsChange} className="w-full bg-gray-800 text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                            <input type="email" name="email" value={details.email} onChange={handleDetailsChange} className="w-full bg-gray-800 text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent" />
                        </div>
                        <button type="submit" className="w-full mt-4 bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all">Save Changes</button>
                    </form>
                );
            case 'password':
                return (
                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Old Password</label>
                            <input type="password" name="oldPassword" value={passwords.oldPassword} onChange={handlePasswordChange} className="w-full bg-gray-800 text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">New Password</label>
                            <input type="password" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} className="w-full bg-gray-800 text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-accent" />
                        </div>
                        <button type="submit" className="w-full mt-4 bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all">Change Password</button>
                    </form>
                );
            case 'avatar':
                return (
                    <form onSubmit={handleUpdateAvatar} className="space-y-4 text-center">
                        <div className="flex justify-center">
                            <img src={avatarPreview} alt="Avatar preview" className="w-32 h-32 rounded-full object-cover border-2 border-gray-700" />
                        </div>
                        <div>
                            <label htmlFor="avatar-upload" className="cursor-pointer bg-gray-700 text-white font-semibold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors">
                                Choose Image
                            </label>
                            <input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                        </div>
                        <button type="submit" className="w-full mt-4 bg-brand-accent text-white font-bold py-3 rounded-md hover:bg-opacity-80 transition-all">Update Avatar</button>
                    </form>
                );
            default:
                return null;
        }
    };
    
    return (
        <div className="min-h-screen bg-black text-white pt-40 pb-20 px-4">
            <div className="container mx-auto max-w-2xl">
                <h1 className="text-5xl font-primary tracking-widest text-center uppercase mb-12">My Profile</h1>
                <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-8">
                    <div className="flex border-b border-gray-700 mb-6">
                        <button onClick={() => setActiveTab('details')} className={`flex items-center gap-2 py-3 px-4 font-semibold transition-colors ${activeTab === 'details' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-gray-400 hover:text-white'}`}><User size={18}/> Details</button>
                        <button onClick={() => setActiveTab('password')} className={`flex items-center gap-2 py-3 px-4 font-semibold transition-colors ${activeTab === 'password' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-gray-400 hover:text-white'}`}><Lock size={18}/> Password</button>
                        <button onClick={() => setActiveTab('avatar')} className={`flex items-center gap-2 py-3 px-4 font-semibold transition-colors ${activeTab === 'avatar' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-gray-400 hover:text-white'}`}><ImageIcon size={18}/> Avatar</button>
                    </div>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ManageUsersPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { getAllUsers } = useAuth();

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const response = await getAllUsers();
                if (response.data.success) {
                    setUsers(response.data.data);
                } else {
                    toast.error(response.data.message);
                }
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to fetch users');
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [getAllUsers]);

    if (loading) return <div>Loading users...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-6">Manage Customers</h1>
             <div className="overflow-x-auto rounded-lg border border-gray-800">
                <table className="min-w-full divide-y-2 divide-gray-800 bg-gray-900/50 text-sm">
                    <thead className="text-left">
                        <tr>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Customer</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Username</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Role</th>
                            <th className="whitespace-nowrap px-4 py-2 font-medium">Joined</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {users.map(user => (
                            <tr key={user._id}>
                                <td className="whitespace-nowrap px-4 py-2 flex items-center gap-3">
                                    <img src={user.avatar?.url || 'https://via.placeholder.com/40'} alt={user.fullName} className="h-10 w-10 rounded-full object-cover" />
                                    <div>
                                        <div className="font-medium">{user.fullName}</div>
                                        <div className="text-gray-400">{user.email}</div>
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-2 text-gray-400">@{user.username}</td>
                                <td className="whitespace-nowrap px-4 py-2">
                                    <span className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 ${user.role === 'ADMIN' ? 'bg-brand-accent/20 text-brand-accent' : 'bg-gray-700 text-gray-300'}`}>
                                        <p className="whitespace-nowrap text-sm">{user.role}</p>
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-2 text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageUsersPage;
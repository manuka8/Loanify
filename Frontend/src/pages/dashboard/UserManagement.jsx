import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Users,
    Shield,
    ShieldCheck,
    ShieldAlert,
    Trash2,
    Mail,
    Calendar,
    Loader2,
    Search,
    MoreVertical,
    X,
    Check,
    AlertTriangle,
    Eye
} from 'lucide-react';
import UserDetailView from './UserDetailView';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [viewingUserId, setViewingUserId] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all'); // all, overdue
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            const url = filterStatus === 'overdue' ? '/admin/users?status=overdue' : '/admin/users';
            const { data } = await api.get(url);
            setUsers(data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [filterStatus]);

    const handleSendNotification = async () => {
        if (!notificationMessage.trim()) return;
        setIsUpdating(true);
        try {
            await api.post(`/admin/users/${selectedUser.id}/notifications`, {
                user_id: selectedUser.id,
                message: notificationMessage
            });
            setShowNotificationModal(false);
            setNotificationMessage('');
            alert('Notification sent successfully!');
        } catch (err) {
            console.error('Failed to send notification', err);
            alert('Failed to send notification.');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleUpdateRole = async (id, newRole) => {
        setIsUpdating(true);
        try {
            await api.put(`/admin/users/${id}/role`, { role: newRole });
            setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
            setShowRoleModal(false);
        } catch (err) {
            alert('Failed to update user role. You might need Super Admin privileges.');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) return;
        try {
            await api.delete(`/admin/users/${id}`);
            setUsers(users.filter(u => u.id !== id));
        } catch (err) {
            alert('Failed to delete user. You might need Super Admin privileges.');
        }
    };

    const filteredUsers = users.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getRoleIcon = (role) => {
        switch (role) {
            case 'super_admin': return <ShieldAlert className="h-5 w-5 text-red-600" />;
            case 'admin': return <ShieldCheck className="h-5 w-5 text-primary-600" />;
            default: return <Shield className="h-5 w-5 text-slate-400" />;
        }
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'super_admin': return 'bg-red-100 text-red-700';
            case 'admin': return 'bg-primary-100 text-primary-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    if (viewingUserId) {
        return <UserDetailView userId={viewingUserId} onBack={() => setViewingUserId(null)} />;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
                <p className="text-slate-500">Manage platform users, roles, and access controls.</p>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search users by name or email..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center space-x-3 w-full md:w-auto">
                    <span className="text-sm font-bold text-slate-500">Filter:</span>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="all">All Users</option>
                        <option value="overdue">Overdue Customers</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-10 w-10 text-primary-500 animate-spin" />
                </div>
            ) : (
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    <th className="px-8 py-5 text-sm font-bold text-slate-900">User Details</th>
                                    <th className="px-8 py-5 text-sm font-bold text-slate-900">Joined Date</th>
                                    <th className="px-8 py-5 text-sm font-bold text-slate-900">Role</th>
                                    <th className="px-8 py-5 text-sm font-bold text-slate-900 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center font-black text-xl">
                                                    {user.full_name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 leading-none mb-1">{user.full_name}</p>
                                                    <div className="flex items-center text-slate-500 text-xs">
                                                        <Mail className="h-3 w-3 mr-1" />
                                                        {user.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center text-slate-600 font-medium">
                                                <Calendar className="h-4 w-4 mr-2 text-slate-400" />
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center">
                                                <span className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${getRoleBadge(user.role)}`}>
                                                    {getRoleIcon(user.role)}
                                                    <span>{user.role.replace('_', ' ')}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    onClick={() => setViewingUserId(user.id)}
                                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg transition-all"
                                                    title="View Details"
                                                >
                                                    <Eye className="h-5 w-5" />
                                                </button>
                                                <button
                                                    onClick={() => { setSelectedUser(user); setShowRoleModal(true); }}
                                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-all"
                                                    title="Manage Role"
                                                >
                                                    <ShieldCheck className="h-5 w-5" />
                                                </button>
                                                <button
                                                    onClick={() => { setSelectedUser(user); setShowNotificationModal(true); }}
                                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-600 rounded-lg transition-all"
                                                    title="Send Notification"
                                                >
                                                    <Mail className="h-5 w-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
                                                    title="Delete User"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                            <Users className="h-12 w-12 mb-4" />
                            <p className="font-medium text-lg">No users found</p>
                        </div>
                    )}
                </div>
            )}

            {/* Role Management Modal */}
            {showRoleModal && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRoleModal(false)}></div>
                    <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-900">Change User Role</h2>
                            <button onClick={() => setShowRoleModal(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                                <X className="h-5 w-5 text-slate-500" />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-bold text-primary-600 shadow-sm">
                                    {selectedUser.full_name?.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{selectedUser.full_name}</p>
                                    <p className="text-xs text-slate-500 uppercase font-black tracking-widest">{selectedUser.role}</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <p className="text-sm font-bold text-slate-700 ml-1">Select New Role</p>
                                {[
                                    { id: 'customer', label: 'Customer', desc: 'Standard user access to apply for loans' },
                                    { id: 'admin', label: 'Admin', desc: 'Can manage loans and configurations' },
                                    { id: 'super_admin', label: 'Super Admin', desc: 'Full system control and user management' }
                                ].map((role) => (
                                    <button
                                        key={role.id}
                                        onClick={() => handleUpdateRole(selectedUser.id, role.id)}
                                        disabled={isUpdating}
                                        className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${selectedUser.role === role.id ? 'border-primary-600 bg-primary-50' : 'border-slate-100 hover:border-primary-200 hover:bg-slate-50'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className={`font-bold ${selectedUser.role === role.id ? 'text-primary-700' : 'text-slate-900'}`}>{role.label}</p>
                                                <p className="text-xs text-slate-500 mt-1">{role.desc}</p>
                                            </div>
                                            {selectedUser.role === role.id && <Check className="h-5 w-5 text-primary-600" />}
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {selectedUser.role !== 'customer' && (
                                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start space-x-3">
                                    <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-800 font-medium">Upgrading or downgrading administrative roles should be done with caution.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Notification Modal */}
            {showNotificationModal && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowNotificationModal(false)}></div>
                    <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-900">Send Notification</h2>
                            <button onClick={() => setShowNotificationModal(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                                <X className="h-5 w-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div>
                                <p className="text-sm font-bold text-slate-700 mb-2">Recipient: {selectedUser.full_name}</p>
                                <textarea
                                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium text-slate-700"
                                    placeholder="Enter your message here..."
                                    value={notificationMessage}
                                    onChange={(e) => setNotificationMessage(e.target.value)}
                                ></textarea>
                            </div>
                            <button
                                onClick={handleSendNotification}
                                disabled={isUpdating || !notificationMessage.trim()}
                                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-50"
                            >
                                {isUpdating ? 'Sending...' : 'Send Message'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;

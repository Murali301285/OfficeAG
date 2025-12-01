import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../services/firebase';
import { Users as UsersIcon, Plus, Edit, Trash2, Search, CheckCircle, XCircle, Mail, Shield, User } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { USER_ROLES } from '../utils/constants';
import { isValidEmail } from '../utils/helpers';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        email: '',
        name: '',
        password: '',
        role: USER_ROLES.SALES_ENGINEER,
        branchId: '',
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch users
            const usersSnapshot = await getDocs(collection(db, 'users'));
            const usersData = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(usersData);

            // Fetch branches for dropdown
            const branchesSnapshot = await getDocs(query(collection(db, 'branches'), where('isActive', '==', true)));
            const branchesData = branchesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBranches(branchesData);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Error loading data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user = null) => {
        if (user) {
            setSelectedUser(user);
            setFormData({
                email: user.email,
                name: user.name,
                password: '', // Don't show password
                role: user.role,
                branchId: user.branchId || '',
            });
        } else {
            setSelectedUser(null);
            setFormData({
                email: '',
                name: '',
                password: '',
                role: USER_ROLES.SALES_ENGINEER,
                branchId: '',
            });
        }
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
        setFormData({
            email: '',
            name: '',
            password: '',
            role: USER_ROLES.SALES_ENGINEER,
            branchId: '',
        });
        setFormErrors({});
    };

    const validateForm = () => {
        const errors = {};

        if (!formData.email.trim()) {
            errors.email = 'Email is required';
        } else if (!isValidEmail(formData.email)) {
            errors.email = 'Invalid email format';
        } else if (!selectedUser) {
            // Check if email already exists (only for new users)
            const existingUser = users.find(u => u.email.toLowerCase() === formData.email.toLowerCase());
            if (existingUser) {
                errors.email = 'A user with this email already exists';
            }
        }

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        }

        if (!selectedUser && !formData.password) {
            errors.password = 'Password is required for new users';
        } else if (!selectedUser && formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        if (!formData.role) {
            errors.role = 'Role is required';
        }

        // Branch is required for sales engineers
        if (formData.role === USER_ROLES.SALES_ENGINEER && !formData.branchId) {
            errors.branchId = 'Branch is required for sales engineers';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const isValid = validateForm();
        if (!isValid) return;

        try {
            setSubmitting(true);

            const userData = {
                email: formData.email.trim(),
                name: formData.name.trim(),
                role: formData.role,
                branchId: formData.role === USER_ROLES.SALES_ENGINEER ? formData.branchId : null,
                isActive: true,
            };

            if (selectedUser) {
                // Update existing user
                await updateDoc(doc(db, 'users', selectedUser.id), {
                    ...userData,
                    updatedAt: serverTimestamp(),
                });
                alert('User updated successfully!');
            } else {
                // Create new user in Firebase Authentication
                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    formData.email,
                    formData.password
                );

                // Create user document in Firestore with the UID
                await addDoc(collection(db, 'users'), {
                    ...userData,
                    uid: userCredential.user.uid,
                    createdAt: serverTimestamp(),
                });

                alert('User created successfully!');
            }

            handleCloseModal();
            fetchData();
        } catch (error) {
            console.error('Error saving user:', error);

            let errorMessage = 'Error saving user. Please try again.';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'This email is already registered in Firebase Authentication.';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Password is too weak. Please use a stronger password.';
            }

            alert(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeactivate = async () => {
        try {
            await updateDoc(doc(db, 'users', selectedUser.id), {
                isActive: false,
                updatedAt: serverTimestamp(),
            });
            alert('User deactivated successfully!');
            setIsConfirmOpen(false);
            setSelectedUser(null);
            fetchData();
        } catch (error) {
            console.error('Error deactivating user:', error);
            alert('Error deactivating user. Please try again.');
        }
    };

    const handleActivate = async (user) => {
        try {
            await updateDoc(doc(db, 'users', user.id), {
                isActive: true,
                updatedAt: serverTimestamp(),
            });
            alert('User activated successfully!');
            fetchData();
        } catch (error) {
            console.error('Error activating user:', error);
            alert('Error activating user. Please try again.');
        }
    };

    const getBranchName = (branchId) => {
        const branch = branches.find(b => b.id === branchId);
        return branch?.branchName || '-';
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Users</h1>
                    <p className="text-slate-600 mt-1">Manage user accounts and roles</p>
                </div>

                <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2">
                    <Plus size={20} />
                    <span>Add User</span>
                </button>
            </div>

            {/* Search */}
            <div className="glass-card p-4">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-400" size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-10"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="table-header">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Role
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Branch
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <UsersIcon className="mx-auto text-slate-400 mb-4" size={48} />
                                        <p className="text-slate-600">
                                            {searchTerm ? 'No users found' : 'No users yet. Add your first user!'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user.id} className="table-row">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-3">
                                                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center">
                                                    <User className="text-white" size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                                <Mail size={16} className="text-slate-400" />
                                                <span>{user.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center space-x-1 px-3 py-1 text-xs font-semibold rounded-full border ${user.role === USER_ROLES.ADMIN
                                                    ? 'bg-purple-100 text-purple-800 border-purple-200'
                                                    : 'bg-blue-100 text-blue-800 border-blue-200'
                                                }`}>
                                                <Shield size={14} />
                                                <span className="capitalize">{user.role.replace('_', ' ')}</span>
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {user.role === USER_ROLES.SALES_ENGINEER ? getBranchName(user.branchId) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user.isActive ? (
                                                <span className="inline-flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full border border-green-200">
                                                    <CheckCircle size={14} />
                                                    <span>Active</span>
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full border border-red-200">
                                                    <XCircle size={14} />
                                                    <span>Inactive</span>
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button
                                                    onClick={() => handleOpenModal(user)}
                                                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={18} />
                                                </button>

                                                {user.isActive ? (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedUser(user);
                                                            setIsConfirmOpen(true);
                                                        }}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Deactivate"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleActivate(user)}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                        title="Activate"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={selectedUser ? 'Edit User' : 'Add User'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Full Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={`input-field ${formErrors.name ? 'border-red-500' : ''}`}
                            placeholder="e.g., John Doe"
                        />
                        {formErrors.name && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.name}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Email <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className={`input-field ${formErrors.email ? 'border-red-500' : ''}`}
                            placeholder="e.g., john@example.com"
                            disabled={!!selectedUser} // Can't change email for existing users
                        />
                        {formErrors.email && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.email}</p>
                        )}
                        {selectedUser && (
                            <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                        )}
                    </div>

                    {/* Password (only for new users) */}
                    {!selectedUser && (
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Password <span className="text-red-600">*</span>
                            </label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className={`input-field ${formErrors.password ? 'border-red-500' : ''}`}
                                placeholder="Minimum 6 characters"
                            />
                            {formErrors.password && (
                                <p className="text-red-600 text-sm mt-1">{formErrors.password}</p>
                            )}
                        </div>
                    )}

                    {/* Role */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Role <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value, branchId: '' })}
                            className={`input-field ${formErrors.role ? 'border-red-500' : ''}`}
                        >
                            <option value={USER_ROLES.SALES_ENGINEER}>Sales Engineer</option>
                            <option value={USER_ROLES.ADMIN}>Admin</option>
                        </select>
                        {formErrors.role && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.role}</p>
                        )}
                    </div>

                    {/* Branch (only for sales engineers) */}
                    {formData.role === USER_ROLES.SALES_ENGINEER && (
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Branch <span className="text-red-600">*</span>
                            </label>
                            <select
                                value={formData.branchId}
                                onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                                className={`input-field ${formErrors.branchId ? 'border-red-500' : ''}`}
                            >
                                <option value="">Select a branch</option>
                                {branches.map(branch => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.branchName}
                                    </option>
                                ))}
                            </select>
                            {formErrors.branchId && (
                                <p className="text-red-600 text-sm mt-1">{formErrors.branchId}</p>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center space-x-3 pt-4 border-t border-slate-200">
                        <button type="button" onClick={handleCloseModal} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1">
                            {submitting ? 'Saving...' : selectedUser ? 'Update User' : 'Create User'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Deactivate Dialog */}
            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => {
                    setIsConfirmOpen(false);
                    setSelectedUser(null);
                }}
                onConfirm={handleDeactivate}
                title="Deactivate User"
                message={`Are you sure you want to deactivate "${selectedUser?.name}"? This user will no longer be able to access the system.`}
                confirmText="Deactivate"
                type="danger"
            />
        </div>
    );
};

export default Users;

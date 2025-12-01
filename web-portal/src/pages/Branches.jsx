import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Building2, Plus, Edit, Trash2, Search, CheckCircle, XCircle, MapPin } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const Branches = () => {
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [formData, setFormData] = useState({
        branchName: '',
        location: '',
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchBranches();
    }, []);

    const fetchBranches = async () => {
        try {
            setLoading(true);
            const snapshot = await getDocs(collection(db, 'branches'));
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBranches(data);
        } catch (error) {
            console.error('Error fetching branches:', error);
            alert('Error loading branches. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (branch = null) => {
        if (branch) {
            setSelectedBranch(branch);
            setFormData({
                branchName: branch.branchName,
                location: branch.location || '',
            });
        } else {
            setSelectedBranch(null);
            setFormData({
                branchName: '',
                location: '',
            });
        }
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedBranch(null);
        setFormData({ branchName: '', location: '' });
        setFormErrors({});
    };

    const validateForm = () => {
        const errors = {};

        if (!formData.branchName.trim()) {
            errors.branchName = 'Branch name is required';
        } else {
            // Check uniqueness (case-insensitive)
            const normalizedName = formData.branchName.trim().toLowerCase();
            const existingBranch = branches.find(
                b => b.branchName.toLowerCase() === normalizedName && b.id !== selectedBranch?.id
            );
            if (existingBranch) {
                errors.branchName = 'A branch with this name already exists';
            }
        }

        if (!formData.location.trim()) {
            errors.location = 'Location is required';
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

            const branchData = {
                branchName: formData.branchName.trim(),
                location: formData.location.trim(),
                isActive: true,
            };

            if (selectedBranch) {
                // Update existing branch
                await updateDoc(doc(db, 'branches', selectedBranch.id), {
                    ...branchData,
                    updatedAt: serverTimestamp(),
                });
                alert('Branch updated successfully!');
            } else {
                // Create new branch
                await addDoc(collection(db, 'branches'), {
                    ...branchData,
                    createdAt: serverTimestamp(),
                });
                alert('Branch added successfully!');
            }

            handleCloseModal();
            fetchBranches();
        } catch (error) {
            console.error('Error saving branch:', error);
            alert('Error saving branch. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeactivate = async () => {
        try {
            await updateDoc(doc(db, 'branches', selectedBranch.id), {
                isActive: false,
                updatedAt: serverTimestamp(),
            });
            alert('Branch deactivated successfully!');
            setIsConfirmOpen(false);
            setSelectedBranch(null);
            fetchBranches();
        } catch (error) {
            console.error('Error deactivating branch:', error);
            alert('Error deactivating branch. Please try again.');
        }
    };

    const handleActivate = async (branch) => {
        try {
            await updateDoc(doc(db, 'branches', branch.id), {
                isActive: true,
                updatedAt: serverTimestamp(),
            });
            alert('Branch activated successfully!');
            fetchBranches();
        } catch (error) {
            console.error('Error activating branch:', error);
            alert('Error activating branch. Please try again.');
        }
    };

    const filteredBranches = branches.filter(branch =>
        branch.branchName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        branch.location?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading branches...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Branches</h1>
                    <p className="text-slate-600 mt-1">Manage branch locations</p>
                </div>

                <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2">
                    <Plus size={20} />
                    <span>Add Branch</span>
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
                        placeholder="Search branches..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-10"
                    />
                </div>
            </div>

            {/* Branches Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="table-header">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Branch Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Location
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
                            {filteredBranches.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center">
                                        <Building2 className="mx-auto text-slate-400 mb-4" size={48} />
                                        <p className="text-slate-600">
                                            {searchTerm ? 'No branches found' : 'No branches yet. Add your first branch!'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredBranches.map(branch => (
                                    <tr key={branch.id} className="table-row">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-3">
                                                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center">
                                                    <Building2 className="text-white" size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">{branch.branchName}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-2 text-sm text-slate-600">
                                                <MapPin size={16} className="text-slate-400" />
                                                <span>{branch.location}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {branch.isActive ? (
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
                                                    onClick={() => handleOpenModal(branch)}
                                                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={18} />
                                                </button>

                                                {branch.isActive ? (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedBranch(branch);
                                                            setIsConfirmOpen(true);
                                                        }}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Deactivate"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleActivate(branch)}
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
                title={selectedBranch ? 'Edit Branch' : 'Add Branch'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Branch Name */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Branch Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.branchName}
                            onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                            className={`input-field ${formErrors.branchName ? 'border-red-500' : ''}`}
                            placeholder="e.g., Downtown Branch"
                        />
                        {formErrors.branchName && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.branchName}</p>
                        )}
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Location <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className={`input-field ${formErrors.location ? 'border-red-500' : ''}`}
                            placeholder="e.g., 123 Main Street, City"
                        />
                        {formErrors.location && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.location}</p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3 pt-4 border-t border-slate-200">
                        <button type="button" onClick={handleCloseModal} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1">
                            {submitting ? 'Saving...' : selectedBranch ? 'Update Branch' : 'Add Branch'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Deactivate Dialog */}
            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => {
                    setIsConfirmOpen(false);
                    setSelectedBranch(null);
                }}
                onConfirm={handleDeactivate}
                title="Deactivate Branch"
                message={`Are you sure you want to deactivate "${selectedBranch?.branchName}"? This branch will no longer be available for new test drives.`}
                confirmText="Deactivate"
                type="danger"
            />
        </div>
    );
};

export default Branches;

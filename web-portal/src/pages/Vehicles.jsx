import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../services/firebase';
import { Car, Plus, Edit, Trash2, Image as ImageIcon, Search, CheckCircle, XCircle } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const Vehicles = () => {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [formData, setFormData] = useState({
        modelName: '',
        imageFile: null,
        imageUrl: '',
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const snapshot = await getDocs(collection(db, 'vehicles'));
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setVehicles(data);
        } catch (error) {
            console.error('Error fetching vehicles:', error);
            alert('Error loading vehicles. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (vehicle = null) => {
        if (vehicle) {
            setSelectedVehicle(vehicle);
            setFormData({
                modelName: vehicle.modelName,
                imageFile: null,
                imageUrl: vehicle.imageUrl || '',
            });
        } else {
            setSelectedVehicle(null);
            setFormData({
                modelName: '',
                imageFile: null,
                imageUrl: '',
            });
        }
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedVehicle(null);
        setFormData({ modelName: '', imageFile: null, imageUrl: '' });
        setFormErrors({});
    };

    const validateForm = async () => {
        const errors = {};

        if (!formData.modelName.trim()) {
            errors.modelName = 'Model name is required';
        } else {
            // Check uniqueness (case-insensitive)
            const normalizedName = formData.modelName.trim().toLowerCase();
            const existingVehicle = vehicles.find(
                v => v.modelName.toLowerCase() === normalizedName && v.id !== selectedVehicle?.id
            );
            if (existingVehicle) {
                errors.modelName = 'A vehicle with this model name already exists';
            }
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }

            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            setFormData({ ...formData, imageFile: file });
        }
    };

    const uploadImage = async (file) => {
        const timestamp = Date.now();
        const fileName = `${timestamp}_${file.name}`;
        const storageRef = ref(storage, `vehicles/${fileName}`);

        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        return url;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const isValid = await validateForm();
        if (!isValid) return;

        try {
            setSubmitting(true);

            let imageUrl = formData.imageUrl;

            // Upload new image if selected
            if (formData.imageFile) {
                imageUrl = await uploadImage(formData.imageFile);
            }

            const vehicleData = {
                modelName: formData.modelName.trim(),
                imageUrl: imageUrl || null,
                isActive: true,
            };

            if (selectedVehicle) {
                // Update existing vehicle
                await updateDoc(doc(db, 'vehicles', selectedVehicle.id), {
                    ...vehicleData,
                    updatedAt: serverTimestamp(),
                });
                alert('Vehicle updated successfully!');
            } else {
                // Create new vehicle
                await addDoc(collection(db, 'vehicles'), {
                    ...vehicleData,
                    createdAt: serverTimestamp(),
                });
                alert('Vehicle added successfully!');
            }

            handleCloseModal();
            fetchVehicles();
        } catch (error) {
            console.error('Error saving vehicle:', error);
            alert('Error saving vehicle. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeactivate = async () => {
        try {
            await updateDoc(doc(db, 'vehicles', selectedVehicle.id), {
                isActive: false,
                updatedAt: serverTimestamp(),
            });
            alert('Vehicle deactivated successfully!');
            setIsConfirmOpen(false);
            setSelectedVehicle(null);
            fetchVehicles();
        } catch (error) {
            console.error('Error deactivating vehicle:', error);
            alert('Error deactivating vehicle. Please try again.');
        }
    };

    const handleActivate = async (vehicle) => {
        try {
            await updateDoc(doc(db, 'vehicles', vehicle.id), {
                isActive: true,
                updatedAt: serverTimestamp(),
            });
            alert('Vehicle activated successfully!');
            fetchVehicles();
        } catch (error) {
            console.error('Error activating vehicle:', error);
            alert('Error activating vehicle. Please try again.');
        }
    };

    const filteredVehicles = vehicles.filter(vehicle =>
        vehicle.modelName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading vehicles...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Vehicles</h1>
                    <p className="text-slate-600 mt-1">Manage vehicle master data</p>
                </div>

                <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2">
                    <Plus size={20} />
                    <span>Add Vehicle</span>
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
                        placeholder="Search vehicles..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-10"
                    />
                </div>
            </div>

            {/* Vehicles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVehicles.length === 0 ? (
                    <div className="col-span-full glass-card p-12 text-center">
                        <Car className="mx-auto text-slate-400 mb-4" size={48} />
                        <p className="text-slate-600">
                            {searchTerm ? 'No vehicles found' : 'No vehicles yet. Add your first vehicle!'}
                        </p>
                    </div>
                ) : (
                    filteredVehicles.map(vehicle => (
                        <div key={vehicle.id} className="glass-card overflow-hidden group hover:shadow-xl transition-all duration-300">
                            {/* Image */}
                            <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden">
                                {vehicle.imageUrl ? (
                                    <img
                                        src={vehicle.imageUrl}
                                        alt={vehicle.modelName}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                ) : (
                                    <Car className="text-slate-400" size={64} />
                                )}

                                {/* Status Badge */}
                                <div className="absolute top-3 right-3">
                                    {vehicle.isActive ? (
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
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-4">{vehicle.modelName}</h3>

                                {/* Actions */}
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => handleOpenModal(vehicle)}
                                        className="flex-1 btn-secondary py-2 text-sm flex items-center justify-center space-x-1"
                                    >
                                        <Edit size={16} />
                                        <span>Edit</span>
                                    </button>

                                    {vehicle.isActive ? (
                                        <button
                                            onClick={() => {
                                                setSelectedVehicle(vehicle);
                                                setIsConfirmOpen(true);
                                            }}
                                            className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 text-sm rounded-lg border border-red-200 transition-colors flex items-center justify-center space-x-1"
                                        >
                                            <Trash2 size={16} />
                                            <span>Deactivate</span>
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleActivate(vehicle)}
                                            className="flex-1 bg-green-50 hover:bg-green-100 text-green-600 font-semibold py-2 text-sm rounded-lg border border-green-200 transition-colors flex items-center justify-center space-x-1"
                                        >
                                            <CheckCircle size={16} />
                                            <span>Activate</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={selectedVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Model Name */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Model Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.modelName}
                            onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                            className={`input-field ${formErrors.modelName ? 'border-red-500' : ''}`}
                            placeholder="e.g., Tesla Model 3"
                        />
                        {formErrors.modelName && (
                            <p className="text-red-600 text-sm mt-1">{formErrors.modelName}</p>
                        )}
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Vehicle Image
                        </label>

                        {/* Current Image Preview */}
                        {(formData.imageUrl || formData.imageFile) && (
                            <div className="mb-3">
                                <img
                                    src={formData.imageFile ? URL.createObjectURL(formData.imageFile) : formData.imageUrl}
                                    alt="Preview"
                                    className="w-full h-48 object-cover rounded-lg border border-slate-200"
                                />
                            </div>
                        )}

                        <div className="flex items-center space-x-3">
                            <label className="btn-secondary cursor-pointer flex items-center space-x-2">
                                <ImageIcon size={18} />
                                <span>{formData.imageFile || formData.imageUrl ? 'Change Image' : 'Upload Image'}</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                            </label>

                            {(formData.imageFile || formData.imageUrl) && (
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, imageFile: null, imageUrl: '' })}
                                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Recommended: JPG, PNG, or WebP. Max size: 5MB
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3 pt-4 border-t border-slate-200">
                        <button type="button" onClick={handleCloseModal} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1">
                            {submitting ? 'Saving...' : selectedVehicle ? 'Update Vehicle' : 'Add Vehicle'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Deactivate Dialog */}
            <ConfirmDialog
                isOpen={isConfirmOpen}
                onClose={() => {
                    setIsConfirmOpen(false);
                    setSelectedVehicle(null);
                }}
                onConfirm={handleDeactivate}
                title="Deactivate Vehicle"
                message={`Are you sure you want to deactivate "${selectedVehicle?.modelName}"? This vehicle will no longer be available for new test drives.`}
                confirmText="Deactivate"
                type="danger"
            />
        </div>
    );
};

export default Vehicles;

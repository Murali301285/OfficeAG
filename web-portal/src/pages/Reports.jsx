import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { FileText, Download, Filter, Calendar, X } from 'lucide-react';
import { formatDateTime, formatPhoneNumber, formatDuration, exportToCSV } from '../utils/helpers';
import { STATUS_COLORS, STATUS_OPTIONS } from '../utils/constants';
import { format } from 'date-fns';

const Reports = () => {
    const [testDrives, setTestDrives] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        status: '',
        branchId: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch test drives
            const drivesSnapshot = await getDocs(
                query(collection(db, 'testDrives'), orderBy('createdAt', 'desc'))
            );
            const drivesData = drivesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setTestDrives(drivesData);

            // Fetch vehicles
            const vehiclesSnapshot = await getDocs(collection(db, 'vehicles'));
            const vehiclesData = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setVehicles(vehiclesData);

            // Fetch branches
            const branchesSnapshot = await getDocs(collection(db, 'branches'));
            const branchesData = branchesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBranches(branchesData);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Error loading data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getVehicleName = (vehicleId) => {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        return vehicle?.modelName || 'Unknown';
    };

    const getBranchName = (branchId) => {
        const branch = branches.find(b => b.id === branchId);
        return branch?.branchName || 'Unknown';
    };

    const applyFilters = () => {
        let filtered = [...testDrives];

        // Date range filter
        if (filters.startDate) {
            const startDate = new Date(filters.startDate);
            startDate.setHours(0, 0, 0, 0);
            filtered = filtered.filter(drive => {
                const driveDate = drive.startTime?.toDate ? drive.startTime.toDate() : new Date(drive.startTime);
                return driveDate >= startDate;
            });
        }

        if (filters.endDate) {
            const endDate = new Date(filters.endDate);
            endDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter(drive => {
                const driveDate = drive.startTime?.toDate ? drive.startTime.toDate() : new Date(drive.startTime);
                return driveDate <= endDate;
            });
        }

        // Status filter
        if (filters.status) {
            filtered = filtered.filter(drive => drive.status === filters.status);
        }

        // Branch filter
        if (filters.branchId) {
            filtered = filtered.filter(drive => drive.branchId === filters.branchId);
        }

        return filtered;
    };

    const filteredData = applyFilters();

    const handleExportCSV = () => {
        if (filteredData.length === 0) {
            alert('No data to export');
            return;
        }

        const exportData = filteredData.map(drive => ({
            'Test Drive ID': drive.id,
            'Customer Name': drive.customerName,
            'Phone Number': drive.phoneNumber,
            'Address': drive.address || '',
            'Vehicle Model': getVehicleName(drive.vehicleId),
            'Branch': getBranchName(drive.branchId),
            'Status': drive.status,
            'Start Time': drive.startTime ? formatDateTime(drive.startTime) : '',
            'End Time': drive.endTime ? formatDateTime(drive.endTime) : '',
            'Start Odometer': drive.startOdometer || '',
            'End Odometer': drive.endOdometer || '',
            'Total Distance (km)': drive.totalDistance || '',
            'Duration (minutes)': drive.duration || '',
            'Remarks': drive.remarks || '',
        }));

        const fileName = `test-drives-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
        exportToCSV(exportData, fileName);
    };

    const clearFilters = () => {
        setFilters({
            startDate: '',
            endDate: '',
            status: '',
            branchId: '',
        });
    };

    const hasActiveFilters = filters.startDate || filters.endDate || filters.status || filters.branchId;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading reports...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Reports</h1>
                    <p className="text-slate-600 mt-1">Generate and export test drive reports</p>
                </div>

                <button
                    onClick={handleExportCSV}
                    disabled={filteredData.length === 0}
                    className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download size={20} />
                    <span>Export CSV</span>
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                        <Filter className="text-slate-600" size={20} />
                        <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
                    </div>

                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center space-x-1"
                        >
                            <X size={16} />
                            <span>Clear Filters</span>
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Start Date */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Start Date
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                className="input-field pl-10"
                            />
                        </div>
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            End Date
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="text-slate-400" size={18} />
                            </div>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                className="input-field pl-10"
                            />
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="input-field"
                        >
                            <option value="">All Statuses</option>
                            {STATUS_OPTIONS.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>

                    {/* Branch */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Branch
                        </label>
                        <select
                            value={filters.branchId}
                            onChange={(e) => setFilters({ ...filters, branchId: e.target.value })}
                            className="input-field"
                        >
                            <option value="">All Branches</option>
                            {branches.map(branch => (
                                <option key={branch.id} value={branch.id}>{branch.branchName}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Results Count */}
                <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-sm text-slate-600">
                        Showing <span className="font-semibold text-slate-900">{filteredData.length}</span> of{' '}
                        <span className="font-semibold text-slate-900">{testDrives.length}</span> test drives
                    </p>
                </div>
            </div>

            {/* Results Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="table-header">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Test Drive ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Customer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Phone
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Vehicle
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Branch
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Duration
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Distance
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center">
                                        <FileText className="mx-auto text-slate-400 mb-4" size={48} />
                                        <p className="text-slate-600">
                                            {hasActiveFilters ? 'No test drives match the selected filters' : 'No test drives yet'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map(drive => (
                                    <tr key={drive.id} className="table-row">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-primary-600 font-semibold">
                                            {drive.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                            {drive.customerName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {formatPhoneNumber(drive.phoneNumber)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                            {getVehicleName(drive.vehicleId)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {getBranchName(drive.branchId)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${STATUS_COLORS[drive.status]}`}>
                                                {drive.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {formatDateTime(drive.startTime)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {drive.duration ? formatDuration(drive.duration) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {drive.totalDistance ? `${drive.totalDistance} km` : '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;

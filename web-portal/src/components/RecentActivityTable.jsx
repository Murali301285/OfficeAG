import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { formatDateTime, formatPhoneNumber, formatDuration, truncateText } from '../utils/helpers';
import { STATUS_COLORS } from '../utils/constants';
import { Search, Calendar, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

const RecentActivityTable = ({ userRole }) => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedActivity, setSelectedActivity] = useState(null);
    const itemsPerPage = 10;

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            setLoading(true);
            const q = query(
                collection(db, 'testDrives'),
                orderBy('createdAt', 'desc'),
                limit(100)
            );

            const snapshot = await getDocs(q);
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setActivities(data);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter activities based on search
    const filteredActivities = activities.filter(activity => {
        const searchLower = searchTerm.toLowerCase();
        return (
            activity.id.toLowerCase().includes(searchLower) ||
            activity.customerName?.toLowerCase().includes(searchLower) ||
            activity.phoneNumber?.includes(searchTerm) ||
            activity.status?.toLowerCase().includes(searchLower)
        );
    });

    // Pagination
    const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedActivities = filteredActivities.slice(startIndex, startIndex + itemsPerPage);

    if (loading) {
        return (
            <div className="glass-card p-8">
                <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
                        <p className="text-sm text-slate-600 mt-1">Latest test drive records</p>
                    </div>

                    {/* Search */}
                    <div className="relative w-full md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="text-slate-400" size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="input-field pl-10 py-2"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="table-header">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                Sl.No
                            </th>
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
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                Duration
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-100">
                        {paginatedActivities.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="px-6 py-12 text-center text-slate-500">
                                    {searchTerm ? 'No results found' : 'No test drives yet'}
                                </td>
                            </tr>
                        ) : (
                            paginatedActivities.map((activity, index) => (
                                <tr key={activity.id} className="table-row">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                        {startIndex + index + 1}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-primary-600 font-semibold">
                                        {activity.id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                        {activity.customerName || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                        {formatPhoneNumber(activity.phoneNumber)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${STATUS_COLORS[activity.status] || 'bg-gray-100 text-gray-800'}`}>
                                            {activity.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                        {formatDateTime(activity.startTime)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                        {activity.duration ? formatDuration(activity.duration) : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <button
                                            onClick={() => setSelectedActivity(activity)}
                                            className="text-primary-600 hover:text-primary-800 transition-colors"
                                            title="View Details"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="text-sm text-slate-600">
                        Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredActivities.length)} of {filteredActivities.length} results
                    </div>

                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <div className="flex items-center space-x-1">
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${currentPage === i + 1
                                            ? 'bg-primary-600 text-white'
                                            : 'text-slate-700 hover:bg-slate-100'
                                        }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {selectedActivity && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedActivity(null)}>
                    <div className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="p-6 border-b border-slate-200">
                            <h3 className="text-xl font-bold text-slate-900">Test Drive Details</h3>
                            <p className="text-sm text-slate-600 mt-1">ID: {selectedActivity.id}</p>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Customer Name</p>
                                    <p className="text-slate-900">{selectedActivity.customerName}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Phone Number</p>
                                    <p className="text-slate-900">{formatPhoneNumber(selectedActivity.phoneNumber)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Address</p>
                                    <p className="text-slate-900">{selectedActivity.address || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Status</p>
                                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${STATUS_COLORS[selectedActivity.status]}`}>
                                        {selectedActivity.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Start Time</p>
                                    <p className="text-slate-900">{formatDateTime(selectedActivity.startTime)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">End Time</p>
                                    <p className="text-slate-900">{selectedActivity.endTime ? formatDateTime(selectedActivity.endTime) : '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Duration</p>
                                    <p className="text-slate-900">{selectedActivity.duration ? formatDuration(selectedActivity.duration) : '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">Total Distance</p>
                                    <p className="text-slate-900">{selectedActivity.totalDistance ? `${selectedActivity.totalDistance} km` : '-'}</p>
                                </div>
                            </div>

                            {selectedActivity.remarks && (
                                <div>
                                    <p className="text-sm font-semibold text-slate-700 mb-1">Remarks</p>
                                    <p className="text-slate-900 bg-slate-50 p-3 rounded-lg">{selectedActivity.remarks}</p>
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-slate-200">
                            <button onClick={() => setSelectedActivity(null)} className="btn-secondary w-full">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecentActivityTable;

import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { TEST_DRIVE_STATUS } from '../utils/constants';
import StatCard from '../components/StatCard';
import ConversionFunnelChart from '../components/ConversionFunnelChart';
import ModelPerformanceChart from '../components/ModelPerformanceChart';
import RecentActivityTable from '../components/RecentActivityTable';
import { Car, Users, TrendingUp, CheckCircle, RefreshCw } from 'lucide-react';

const Dashboard = ({ userRole }) => {
    const [stats, setStats] = useState({
        totalDrives: 0,
        inProgress: 0,
        completed: 0,
        booked: 0,
    });
    const [funnelData, setFunnelData] = useState([]);
    const [modelData, setModelData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch all test drives
            const drivesSnapshot = await getDocs(collection(db, 'testDrives'));
            const drives = drivesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Calculate stats
            const totalDrives = drives.length;
            const inProgress = drives.filter(d => d.status === TEST_DRIVE_STATUS.IN_PROGRESS).length;
            const completed = drives.filter(d => d.status === TEST_DRIVE_STATUS.COMPLETED).length;
            const quotationSent = drives.filter(d => d.status === TEST_DRIVE_STATUS.QUOTATION_SENT).length;
            const booked = drives.filter(d => d.status === TEST_DRIVE_STATUS.BOOKED).length;
            const lost = drives.filter(d => d.status === TEST_DRIVE_STATUS.LOST).length;

            setStats({
                totalDrives,
                inProgress,
                completed,
                booked,
            });

            // Prepare funnel data
            setFunnelData([
                { name: 'In Progress', value: inProgress },
                { name: 'Completed', value: completed },
                { name: 'Quotation Sent', value: quotationSent },
                { name: 'Booked', value: booked },
                { name: 'Lost', value: lost },
            ]);

            // Fetch vehicles for model performance
            const vehiclesSnapshot = await getDocs(collection(db, 'vehicles'));
            const vehicles = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Calculate model performance
            const modelCounts = {};
            drives.forEach(drive => {
                const vehicle = vehicles.find(v => v.id === drive.vehicleId);
                const modelName = vehicle?.modelName || 'Unknown';
                modelCounts[modelName] = (modelCounts[modelName] || 0) + 1;
            });

            const modelPerformance = Object.entries(modelCounts).map(([name, count]) => ({
                name,
                count,
            }));

            setModelData(modelPerformance);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-600 mt-1">Welcome to Test Drive Tracker</p>
                </div>
                <button
                    onClick={fetchDashboardData}
                    className="btn-secondary flex items-center space-x-2"
                >
                    <RefreshCw size={18} />
                    <span>Refresh</span>
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Test Drives"
                    value={stats.totalDrives}
                    icon={Car}
                    color="primary"
                />
                <StatCard
                    title="In Progress"
                    value={stats.inProgress}
                    icon={TrendingUp}
                    color="warning"
                />
                <StatCard
                    title="Completed"
                    value={stats.completed}
                    icon={CheckCircle}
                    color="success"
                />
                <StatCard
                    title="Booked"
                    value={stats.booked}
                    icon={Users}
                    color="purple"
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ConversionFunnelChart data={funnelData} />
                <ModelPerformanceChart data={modelData} />
            </div>

            {/* Recent Activity Table */}
            <RecentActivityTable userRole={userRole} />
        </div>
    );
};

export default Dashboard;

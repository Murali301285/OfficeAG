import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { CHART_COLORS } from '../utils/constants';

const ModelPerformanceChart = ({ data }) => {
    // Sort data by count in descending order
    const sortedData = [...data].sort((a, b) => b.count - a.count);

    // Color array for bars
    const colors = [
        CHART_COLORS.primary,
        CHART_COLORS.secondary,
        CHART_COLORS.success,
        CHART_COLORS.warning,
        CHART_COLORS.info,
    ];

    return (
        <div className="glass-card p-6">
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900">Model Performance</h3>
                <p className="text-sm text-slate-600 mt-1">Test drives by vehicle model</p>
            </div>

            <ResponsiveContainer width="100%" height={300}>
                <BarChart
                    data={sortedData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" stroke="#64748b" />
                    <YAxis dataKey="name" type="category" stroke="#64748b" width={120} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        }}
                        cursor={{ fill: 'rgba(14, 165, 233, 0.1)' }}
                    />
                    <Legend />
                    <Bar dataKey="count" name="Test Drives" radius={[0, 8, 8, 0]}>
                        {sortedData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ModelPerformanceChart;

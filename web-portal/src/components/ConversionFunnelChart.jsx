import { FunnelChart, Funnel, LabelList, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { CHART_COLORS } from '../utils/constants';

const ConversionFunnelChart = ({ data }) => {
    const colors = [
        CHART_COLORS.info,
        CHART_COLORS.primary,
        CHART_COLORS.secondary,
        CHART_COLORS.success,
        CHART_COLORS.danger,
    ];

    return (
        <div className="glass-card p-6">
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900">Conversion Funnel</h3>
                <p className="text-sm text-slate-600 mt-1">Test drive status progression</p>
            </div>

            <ResponsiveContainer width="100%" height={400}>
                <FunnelChart>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        }}
                    />
                    <Funnel
                        dataKey="value"
                        data={data}
                        isAnimationActive
                    >
                        <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                    </Funnel>
                </FunnelChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
                {data.map((item, index) => (
                    <div key={item.name} className="flex items-center space-x-2">
                        <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: colors[index % colors.length] }}
                        ></div>
                        <div className="flex-1">
                            <p className="text-xs font-medium text-slate-700">{item.name}</p>
                            <p className="text-sm font-bold text-slate-900">{item.value}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ConversionFunnelChart;

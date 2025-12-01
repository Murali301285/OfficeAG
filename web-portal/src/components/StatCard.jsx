import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => {
    const colorClasses = {
        primary: 'from-primary-600 to-primary-700',
        success: 'from-green-600 to-green-700',
        warning: 'from-orange-600 to-orange-700',
        danger: 'from-red-600 to-red-700',
        info: 'from-blue-600 to-blue-700',
        purple: 'from-purple-600 to-purple-700',
    };

    const iconBgClasses = {
        primary: 'bg-primary-100 text-primary-600',
        success: 'bg-green-100 text-green-600',
        warning: 'bg-orange-100 text-orange-600',
        danger: 'bg-red-100 text-red-600',
        info: 'bg-blue-100 text-blue-600',
        purple: 'bg-purple-100 text-purple-600',
    };

    return (
        <div className="stat-card group">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-slate-900 mb-2">{value}</h3>

                    {trend && (
                        <div className="flex items-center space-x-1">
                            {trend === 'up' ? (
                                <TrendingUp className="text-green-600" size={16} />
                            ) : (
                                <TrendingDown className="text-red-600" size={16} />
                            )}
                            <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                                {trendValue}
                            </span>
                            <span className="text-xs text-slate-500">vs last month</span>
                        </div>
                    )}
                </div>

                <div className={`p-3 rounded-xl ${iconBgClasses[color]} transition-transform duration-300 group-hover:scale-110`}>
                    <Icon size={24} />
                </div>
            </div>

            {/* Decorative gradient line */}
            <div className={`h-1 w-full bg-gradient-to-r ${colorClasses[color]} rounded-full mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
        </div>
    );
};

export default StatCard;

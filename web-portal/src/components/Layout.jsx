import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
    LayoutDashboard,
    Car,
    Building2,
    Users,
    FileText,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { useState } from 'react';

const Layout = ({ userRole }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error('Error signing out:', error);
            alert('Error signing out. Please try again.');
        }
    };

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'sales_engineer'] },
        { path: '/vehicles', label: 'Vehicles', icon: Car, roles: ['admin'] },
        { path: '/branches', label: 'Branches', icon: Building2, roles: ['admin'] },
        { path: '/users', label: 'Users', icon: Users, roles: ['admin'] },
        { path: '/reports', label: 'Reports', icon: FileText, roles: ['admin'] },
    ];

    const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === '/';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
            {/* Header */}
            <header className="glass-card sticky top-0 z-50 border-b border-white/20">
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo and Title */}
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>

                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center shadow-lg">
                                    <Car className="text-white" size={24} />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-gradient">Test Drive Tracker</h1>
                                    <p className="text-xs text-slate-500">Admin Portal</p>
                                </div>
                            </div>
                        </div>

                        {/* User info and logout */}
                        <div className="flex items-center space-x-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-semibold text-slate-700">{auth.currentUser?.email}</p>
                                <p className="text-xs text-slate-500 capitalize">{userRole?.replace('_', ' ')}</p>
                            </div>

                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors duration-200"
                            >
                                <LogOut size={18} />
                                <span className="hidden sm:inline font-medium">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside className={`
          fixed lg:static inset-y-0 left-0 z-40 w-64 
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          mt-16 lg:mt-0
        `}>
                    <nav className="h-[calc(100vh-4rem)] lg:h-screen glass-card border-r border-white/20 p-4 space-y-2 overflow-y-auto">
                        {filteredNavItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg font-medium
                    transition-all duration-200
                    ${active
                                            ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30'
                                            : 'text-slate-700 hover:bg-white/60 hover:shadow-md'
                                        }
                  `}
                                >
                                    <Icon size={20} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* Overlay for mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-30 lg:hidden mt-16"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>

            {/* Footer */}
            <footer className="glass-card border-t border-white/20 py-4 mt-8">
                <div className="px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-slate-600">
                        © {new Date().getFullYear()} Test Drive Tracker. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Layout;

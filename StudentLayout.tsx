
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, Settings } from 'lucide-react';

export default function StudentLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
        const isActive = location.pathname === to;
        return (
            <button
                onClick={() => navigate(to)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full transition-colors ${isActive
                    ? 'bg-indigo-50 text-indigo-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
            >
                <Icon size={20} />
                {label}
            </button>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 fixed h-full z-10 hidden md:block">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
                        <User className="h-6 w-6" />
                        Student Portal
                    </h2>
                    <p className="text-sm text-gray-500 mt-1 truncate">{user?.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{user?.id}</p>
                </div>

                <nav className="p-4 space-y-2">
                    <NavItem to="/student/dashboard" icon={LayoutDashboard} label="Dashboard" />
                    <NavItem to="/student/settings" icon={Settings} label="Settings" />
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-gray-100">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-red-600 hover:bg-red-50 transition-colors"
                    >
                        <LogOut size={20} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-8">
                <Outlet />
            </main>
        </div>
    );
}

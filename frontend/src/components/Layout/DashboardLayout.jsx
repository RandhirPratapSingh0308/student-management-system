import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Users,
    BookOpen,
    Layers,
    IndianRupee,
    CalendarCheck,
    LayoutDashboard,
    LogOut,
    Menu,
    ClipboardCheck
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, role: 'admin' },
        { name: 'Students', href: '/students', icon: Users, role: 'admin' },
        { name: 'Courses', href: '/courses', icon: BookOpen, role: 'admin' },
        { name: 'Batches', href: '/batches', icon: Layers, role: 'admin' },
        { name: 'Fees', href: '/fees', icon: IndianRupee, role: 'admin' },
        { name: 'Attendance', href: '/attendance', icon: CalendarCheck, role: 'admin' },
        { name: 'Test Series', href: '/test-series', icon: ClipboardCheck },
        { name: 'Results', href: '/test-series/results', icon: ClipboardCheck },
    ];

    const filteredNavigation = navigation.filter(item => !item.role || item.role === user?.role);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className={cn(
                "bg-white border-r border-gray-200 transition-all duration-300 flex flex-col fixed h-full z-20",
                isSidebarOpen ? "w-64" : "w-20 -translate-x-full lg:translate-x-0"
            )}>
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
                    <span className={cn("font-bold text-xl text-primary transition-all duration-200",
                        !isSidebarOpen && "lg:hidden"
                    )}>
                        InstiAdmin
                    </span>
                    <span className={cn("text-primary font-bold text-xl hidden", !isSidebarOpen && "lg:block")}>
                        IA
                    </span>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {filteredNavigation.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                className={({ isActive }) => cn(
                                    "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                )}
                                title={!isSidebarOpen ? item.name : undefined}
                            >
                                <Icon className={cn(
                                    "flex-shrink-0 h-5 w-5 transition-colors",
                                    "text-current"
                                )} />
                                <span className={cn(
                                    "ml-3 transition-opacity duration-200",
                                    !isSidebarOpen && "lg:hidden"
                                )}>
                                    {item.name}
                                </span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <button
                        onClick={handleLogout}
                        className={cn(
                            "flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors group",
                            !isSidebarOpen && "justify-center lg:justify-start"
                        )}
                        title={!isSidebarOpen ? "Logout" : undefined}
                    >
                        <LogOut className="h-5 w-5 flex-shrink-0" />
                        <span className={cn("ml-3", !isSidebarOpen && "lg:hidden")}>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className={cn(
                "flex-1 flex flex-col transition-all duration-300 w-full",
                isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
            )}>
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 w-full">
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                                {user?.username?.[0]?.toUpperCase() || 'A'}
                            </div>
                            <span className="text-sm font-medium text-gray-700 hidden sm:block">
                                {user?.username}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50/50 p-4 sm:p-6 lg:p-8">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

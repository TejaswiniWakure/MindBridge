import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, LayoutDashboard, Users, Calendar, Clock, MessageSquare, AlertCircle, LogOut } from 'lucide-react';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { NotificationBell } from '../components/ui/NotificationBell';

export const TherapistLayout = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner fullPage />;
  if (!user || user.role !== 'therapist') {
    navigate('/login');
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/therapist/dashboard', icon: LayoutDashboard },
    { name: 'My Clients', path: '/therapist/clients', icon: Users },
    { name: 'Availability', path: '/therapist/availability', icon: Clock },
    { name: 'Calendar', path: '/therapist/sessions', icon: Calendar },
    { name: 'Messages', path: '/therapist/messages', icon: MessageSquare },
    { name: 'Alerts', path: '/therapist/alerts', icon: AlertCircle },
  ];

  
  const isOnboarding = window.location.pathname.includes('/therapist/onboarding');
  
  if (isOnboarding) {
    return <Outlet />;
  }
  
  return (
    <div className="min-h-screen bg-[#F4F8FB] flex selection:bg-blue-50 selection:text-[#0F172A]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#FAFCFF] border-r border-[#DCE7F2] sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-2 text-[#0F172A] mb-6">
          <Leaf className="h-6 w-6 text-[#1E3A5F]" />
          <span className="text-xl font-bold tracking-tight">Mindwell Pro</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-colors text-sm font-medium ${
                  isActive ? 'bg-blue-50 text-[#0F172A]' : 'text-slate-500 hover:bg-[#F4F8FB] hover:text-[#0F172A]'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-[#DCE7F2]">
          <div className="flex items-center gap-3 px-3 py-3 mb-2">
             <div className="h-8 w-8 bg-[#0F172A] text-white rounded-full flex items-center justify-center font-bold text-xs">
                {user.name?.charAt(0).toUpperCase()}
             </div>
             <div className="text-sm font-bold text-[#0F172A]">Dr. {user.name?.split(' ')[1] || user.name}</div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-3 w-full rounded-xl text-slate-500 hover:bg-[#F4F8FB] transition-colors text-sm font-medium">
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-end px-4 md:px-10 pt-4">
          <NotificationBell />
        </div>
        <div className="flex-1 px-4 md:px-10 pb-4 md:pb-10 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

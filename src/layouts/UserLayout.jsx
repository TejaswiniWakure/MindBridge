import React from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Leaf, Home, Target, LineChart, Bot, Users, Stethoscope, Calendar, MessageSquare, BookOpen, UserCircle, LogOut, Lock, Lightbulb, Map, Flag } from 'lucide-react';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { NotificationBell } from '../components/ui/NotificationBell';

export const UserLayout = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  if (loading) return <LoadingSpinner fullPage />;
  if (!user) {
    navigate('/login');
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navGroups = [
    {
      title: 'MAIN',
      items: [
        { name: 'Dashboard', path: '/app/dashboard', icon: Home, lockedBeforeOnboarding: true }
      ]
    },
    {
      title: 'MY WELLNESS',
      items: [
        { name: 'Wellness Plan', path: '/app/wellness-plan', icon: Target, lockedBeforeOnboarding: true },
        { name: 'Progress', path: '/app/progress', icon: LineChart, lockedBeforeOnboarding: true }
      ]
    },
    {
      title: 'COMPANION',
      items: [
        { name: 'AI Companion', path: '/app/support/companion', icon: Bot, lockedBeforeOnboarding: true }
      ]
    },
    {
      title: 'SUPPORT',
      items: [
        { name: 'Support Circle', path: '/app/support/circle', icon: Users, lockedBeforeOnboarding: true },
        { name: 'Professionals', path: '/app/professionals', icon: Stethoscope, lockedBeforeOnboarding: true },
        { name: 'Appointments', path: '/app/appointments', icon: Calendar, lockedBeforeOnboarding: true },
        { name: 'Messages', path: '/app/messages', icon: MessageSquare, lockedBeforeOnboarding: true }
      ]
    },
    {
      title: 'RESOURCES',
      items: [
        { name: 'Resources', path: '/app/resources', icon: BookOpen, lockedBeforeOnboarding: true }
      ]
    }
  ];

  const isOnboardingComplete = user.onboardingStatus === 'COMPLETED';

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex selection:bg-[#E1EFFA] selection:text-[#0F172A]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#FAFCFF] border-r border-[#DCE7F2] sticky top-0 h-screen">
        <div className="px-6 py-5 flex items-center gap-2 text-[#0F172A]">
          <Leaf className="h-5 w-5 text-[#1E3A5F]" />
          <span className="text-lg font-bold tracking-tight">Mindwell</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-4 overflow-y-auto pb-4">
          {navGroups.map((group, i) => (
            <div key={i}>
              <h3 className="px-3 text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-2">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isLocked = item.lockedBeforeOnboarding && !isOnboardingComplete;
                  
                  return (
                    <div key={item.name}>
                      {isLocked ? (
                          <button 
                          onClick={() => addToast('Complete your wellness onboarding and assessment to unlock your personalized Mindwell experience.', 'error')}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors text-sm font-medium text-[#64748B] opacity-60 cursor-not-allowed hover:bg-[#F4F8FB]"
                        >
                          <div className="flex items-center gap-3">
                            <item.icon className="h-4 w-4" />
                            {item.name}
                          </div>
                          <Lock className="w-3 h-3" />
                        </button>
                      ) : (
                        <NavLink
                          to={item.path}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                              isActive ? 'bg-[#EAF2FA] text-[#0F172A]' : 'text-[#475569] hover:bg-[#F4F8FB] hover:text-[#0F172A]'
                            }`
                          }
                        >
                          <item.icon className="h-4 w-4" />
                          {item.name}
                        </NavLink>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          
          {!isOnboardingComplete && location.pathname !== '/app/onboarding' && (
            <div className="mx-3 mt-4 p-4 bg-[#181818] text-white rounded-xl shadow-lg">
              <h4 className="text-sm font-bold mb-1">Setup Required</h4>
              <p className="text-xs text-[#DCDCDC] mb-3 leading-relaxed">Complete your onboarding to unlock your dashboard.</p>
              <button 
                onClick={() => navigate('/app/onboarding')}
                className="w-full py-2 bg-white text-[#181818] rounded-lg text-xs font-bold transition-transform hover:scale-[1.02]"
              >
                Continue Setup
              </button>
            </div>
          )}
        </nav>
        
        <div className="p-4 border-t border-[#DCE7F2] space-y-1">
          <NavLink to="/app/profile" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${isActive ? 'bg-[#EAF2FA] text-[#0F172A]' : 'text-[#475569] hover:bg-[#F4F8FB]'}`}>
            <UserCircle className="h-4 w-4" />
            Profile
          </NavLink>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-[#475569] hover:bg-[#F4F8FB] transition-colors text-sm font-medium">
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-end px-4 md:px-8 pt-4">
          <NotificationBell />
        </div>
        <div className="flex-1 px-4 md:px-8 pb-4 md:pb-8 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

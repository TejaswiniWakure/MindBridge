import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { HeartPulse, Mail, Phone } from 'lucide-react';

export const PublicLayout = () => {
  const location = useLocation();
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F4F8FB] selection:bg-[#0F172A] selection:text-white">
      {/* SOLID DARK HEADER */}
      <header className="fixed top-0 w-full z-50 bg-[#0F172A] border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shadow-md">
              <HeartPulse className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Mindwell</span>
          </Link>
          
          {/* Center Navigation */}
          {isLanding && (
            <nav className="hidden md:flex space-x-8">
              {['How It Works', 'Features', 'Assessments', 'Professionals', 'Contact'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                  className="text-sm font-bold text-slate-300 hover:text-white transition-colors"
                >
                  {item}
                </a>
              ))}
            </nav>
          )}
          
          {/* Right Actions */}
          <div className="flex items-center space-x-6">
            <Link to="/login" className="text-sm font-bold text-slate-300 hover:text-white transition-colors">Sign In</Link>
            <Link to="/signup" className="bg-white text-[#0F172A] px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-100 transition-all">
              Get Started
            </Link>
          </div>
        </div>
      </header>
      
      <main className="flex-grow pt-20">
        <Outlet />
      </main>
      
      {/* SOLID DARK FOOTER — ONLY ON LANDING PAGE (/) */}
      {isLanding && (
      <footer className="bg-[#0F172A] py-16 border-t border-gray-800 mt-auto text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            
            {/* Brand Column */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shadow-sm">
                  <HeartPulse className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">Mindwell</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300 font-medium">
                A clinically validated platform connecting individuals with evidence-based mental health assessments, tracking, and professional care.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold mb-6 tracking-wide text-sm text-white">Platform</h4>
              <ul className="space-y-4 text-sm font-medium">
                {['How It Works', 'Clinical Features', 'Assessments Library', 'For Professionals'].map(link => (
                  <li key={link}><a href="#" className="text-slate-400 hover:text-white transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>

            {/* Legal & Support */}
            <div>
              <h4 className="font-bold mb-6 tracking-wide text-sm text-white">Legal & Support</h4>
              <ul className="space-y-4 text-sm font-medium">
                {['Privacy Policy (HIPAA)', 'Terms of Service', 'Crisis Resources', 'Help Center'].map(link => (
                  <li key={link}><a href="#" className="text-slate-400 hover:text-white transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="font-bold mb-6 tracking-wide text-sm text-white">Contact Us</h4>
              <ul className="space-y-4 text-sm font-medium">
                <li className="flex items-center gap-3 group cursor-pointer">
                  <div className="bg-white/10 p-2 rounded-lg border border-white/5 group-hover:border-white/20 transition-colors"><Mail className="w-4 h-4 text-white" /></div>
                  <span className="text-slate-400 group-hover:text-white transition-colors">support@mindwell.health</span>
                </li>
                <li className="flex items-center gap-3 group cursor-pointer">
                  <div className="bg-white/10 p-2 rounded-lg border border-white/5 group-hover:border-white/20 transition-colors"><Phone className="w-4 h-4 text-white" /></div>
                  <span className="text-slate-400 group-hover:text-white transition-colors">1 (800) 555-0123</span>
                </li>
              </ul>
            </div>

          </div>
          
          <div className="pt-8 border-t border-gray-800 text-xs font-bold text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
            <p>&copy; {new Date().getFullYear()} Mindwell Health, Inc. All rights reserved.</p>
            <p className="uppercase tracking-widest">Not intended for emergency crisis situations.</p>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Loader2 } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login({ email, password }); 
      const user = data.user;
      if (user?.role === 'admin') navigate('/admin/dashboard');
      else if (user?.role === 'therapist') {
         if (user.therapistProfile?.isCompleted && user.therapistProfile?.verificationStatus === 'APPROVED') {
            navigate('/therapist/dashboard');
         } else {
            navigate('/therapist/onboarding');
         }
      }
      else {
         if (user.onboardingStatus !== 'COMPLETED') navigate('/app/onboarding');
         else navigate('/app/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F6F4] p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-sm border border-[#DCDCDC] animate-in slide-in-from-bottom-4 duration-500">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[#202020] rounded-xl mb-4 shadow-lg">
            <span className="text-white font-serif font-bold text-xl">M</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#181818] mb-2">Welcome Back</h1>
          <p className="text-[#555555]">Sign in to your Mindwell portal.</p>
        </div>
        
        {error && <div className="bg-[#F6F6F4] border border-[#202020] text-[#202020] text-sm p-3 rounded-xl mb-6 text-center font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-2 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#858585]" />
              <input 
                type="email" 
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="hello@example.com"
                className="w-full bg-[#F6F6F4] border border-[#DCDCDC] text-[#181818] px-12 py-3.5 rounded-2xl focus:outline-none focus:border-[#202020] focus:ring-1 focus:ring-[#202020] transition-all"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-2 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#858585]" />
              <input 
                type="password" 
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-[#F6F6F4] border border-[#DCDCDC] text-[#181818] px-12 py-3.5 rounded-2xl focus:outline-none focus:border-[#202020] focus:ring-1 focus:ring-[#202020] transition-all"
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#202020] hover:bg-[#333333] text-white font-bold py-4 rounded-2xl shadow-lg shadow-black/5 transition-all mt-6 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>
        </form>
        
        <p className="text-center text-sm text-[#858585] mt-8">
          Don't have an account? <Link to="/signup" className="text-[#202020] font-bold hover:underline">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

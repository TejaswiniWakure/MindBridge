import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';
import { useToast } from '../../components/ui/Toast';
import { User, Mail, Lock, Loader2, UserRound, HeartPulse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Signup = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  const handleChange = (e) => {
    setErrorMsg('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  const { register } = useAuth();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register({ 
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      addToast('Account created successfully!', 'success');
      navigate('/login');
      
    } catch (err) {
      console.error('SIGNUP ERROR:', err);
      let debugStr = err.message;
      if (err.response) debugStr += ' | Status: ' + err.response.status;
      else if (err.request) debugStr += ' | Network Error (No Response)';
      
      const msg = err.response?.data?.message || 'Error: ' + debugStr;
      setErrorMsg(msg);
      addToast(msg, 'error');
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
          <h1 className="text-2xl font-serif font-bold text-[#181818] mb-2">Create Account</h1>
          <p className="text-[#555555]">Sign up to get started.</p>
        </div>
        
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-bold text-center">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3 mb-2">
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'user'})}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                formData.role === 'user' 
                  ? 'border-[#202020] bg-[#202020] text-white shadow-md' 
                  : 'border-[#DCDCDC] bg-[#F6F6F4] text-[#858585] hover:border-[#202020] hover:text-[#202020]'
              }`}
            >
              <UserRound className="w-6 h-6 mb-2" />
              <span className="text-sm font-bold">Personal User</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({...formData, role: 'therapist'})}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                formData.role === 'therapist' 
                  ? 'border-[#202020] bg-[#202020] text-white shadow-md' 
                  : 'border-[#DCDCDC] bg-[#F6F6F4] text-[#858585] hover:border-[#202020] hover:text-[#202020]'
              }`}
            >
              <HeartPulse className="w-6 h-6 mb-2" />
              <span className="text-sm font-bold">Professional</span>
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-2 ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#858585]" />
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="First Last"
                className="w-full bg-[#F6F6F4] border border-[#DCDCDC] text-[#181818] px-12 py-3.5 rounded-2xl focus:outline-none focus:border-[#202020] focus:ring-1 focus:ring-[#202020] transition-all"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-2 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#858585]" />
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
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
                value={formData.password}
                onChange={handleChange}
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
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign Up'}
          </button>
        </form>
        
        <p className="text-center text-sm text-[#858585] mt-8">
          Already have an account? <Link to="/login" className="text-[#202020] font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

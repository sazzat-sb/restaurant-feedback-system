
import React, { useState } from 'react';
import { Lock, User, LogIn, ShieldAlert } from 'lucide-react';
import { getSuperAdminCredentials } from '../store';

interface SuperAdminLoginProps {
  onLoginSuccess: (username: string) => void;
}

const SuperAdminLogin: React.FC<SuperAdminLoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const creds = await getSuperAdminCredentials();
      if (username === creds.username && password === creds.password) {
        onLoginSuccess(username);
      } else {
        setError('Invalid super admin credentials');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="bg-[#1a1c2c] p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-indigo-500/20 relative overflow-hidden text-white">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl"></div>
        
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert size={40} className="text-indigo-400" />
          </div>
          <h2 className="text-3xl font-serif font-bold tracking-tight">Super Control</h2>
          <p className="text-indigo-300/40 text-[10px] uppercase tracking-[0.3em] mt-2 font-black">Global Administration</p>
        </div>

        {error && (
          <div className="bg-rose-500/10 text-rose-400 px-4 py-3 rounded-xl text-xs font-semibold mb-6 border border-rose-500/20">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest font-black text-indigo-400">Identity</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500" size={18} />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-500/20 bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder:text-white/10"
                placeholder="Super Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest font-black text-indigo-400">Secret Key</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500" size={18} />
              <input
                type="password"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-500/20 bg-white/5 focus:bg-white/10 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white placeholder:text-white/10"
                placeholder="Super Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group"
          >
            {isLoading ? 'Decrypting...' : 'Enter Sanctuary'} <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default SuperAdminLogin;

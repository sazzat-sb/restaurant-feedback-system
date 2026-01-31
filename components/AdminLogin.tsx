
import React, { useState } from 'react';
import { Lock, User, LogIn } from 'lucide-react';
import { getRestaurantByCredentials } from '../store';

interface AdminLoginProps {
  onLoginSuccess: (username: string, restaurantId: string) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const restaurant = await getRestaurantByCredentials({ username, password });
      if (restaurant) {
        if (!restaurant.isActive) {
          setError('This portal is currently deactivated. Please contact support.');
          return;
        }
        onLoginSuccess(username, restaurant.id);
      } else {
        setError('Invalid credentials for this portal.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-amber-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
        
        <div className="text-center mb-10 relative">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg border-4 border-amber-500 mx-auto mb-6 flex items-center justify-center overflow-hidden">
            <img 
                src="https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=200" 
                alt="Logo" 
                className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-3xl font-serif font-bold text-[#4a2c2a]">Owner Portal</h2>
          <p className="text-amber-800/60 text-sm mt-1 uppercase tracking-widest font-bold">Authorized Access Only</p>
        </div>

        {error && (
          <div className="bg-rose-50 text-rose-600 px-4 py-3 rounded-xl text-xs font-semibold mb-6 border border-rose-100 animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6 relative">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-amber-800 mb-1 block">Staff Key</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" size={18} />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-amber-100 focus:ring-2 focus:ring-amber-500 outline-none transition-all bg-amber-50/30 text-black"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-amber-800 mb-1 block">Secret Pass</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" size={18} />
              <input
                type="password"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-amber-100 focus:ring-2 focus:ring-amber-500 outline-none transition-all bg-amber-50/30 text-black"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 bg-[#4a2c2a] hover:bg-[#5d3a38] text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-900/10 flex items-center justify-center gap-2 group ${isLoading ? 'opacity-70' : ''}`}
          >
            {isLoading ? 'Decrypting...' : 'Enter Dashboard'} <LogIn size={20} className="text-amber-400 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;

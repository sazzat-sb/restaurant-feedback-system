
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, Star, Search, LogOut, 
  Trash2, BarChart3, RefreshCcw, TrendingUp, Settings,
  Save, Bell, AlertTriangle, X,
  Check, LayoutDashboard, FilePieChart, QrCode,
  Instagram, Facebook, Globe, Lock, Wifi, WifiOff
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Feedback, Restaurant } from '../types';
import { getFeedbacks, updateFeedbackStatus, updateMultipleFeedbackStatus, deleteFeedback, updateRestaurant, getRestaurants } from '../store';
import ReportsPanel from './ReportsPanel';
import QRCodeTool from './QRCodeTool';

interface AdminDashboardProps {
  restaurantId: string;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ restaurantId, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'monitor' | 'reports' | 'qr'>('monitor');
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState<number | 'all'>('all');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [feedbackData, allRestaurants] = await Promise.all([
        getFeedbacks(restaurantId),
        getRestaurants()
      ]);
      setFeedbacks(feedbackData);
      const current = allRestaurants.find(r => r.id === restaurantId);
      if (current) {
        setRestaurant(current);
        setSettingsData({
          password: current.password,
          instagramUrl: current.instagramUrl || '',
          facebookUrl: current.facebookUrl || '',
          websiteUrl: current.websiteUrl || ''
        });
      }
      setIsOnline(true);
    } catch (err) {
      console.error("Dashboard sync error:", err);
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  // Settings State
  const [settingsData, setSettingsData] = useState({
    password: '',
    instagramUrl: '',
    facebookUrl: '',
    websiteUrl: ''
  });
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const lowRatings = useMemo(() => {
    return feedbacks.filter(f => f.overallRating <= 2 && f.status === 'active');
  }, [feedbacks]);

  const stats = useMemo(() => {
    const active = feedbacks.filter(f => f.status === 'active');
    const today = feedbacks.filter(f => {
      const date = new Date(f.createdAt);
      const now = new Date();
      return date.toDateString() === now.toDateString();
    });
    const avg = feedbacks.length > 0 
      ? feedbacks.reduce((acc, curr) => acc + curr.overallRating, 0) / feedbacks.length 
      : 0;

    return {
      total: feedbacks.length,
      average: avg.toFixed(1),
      todayCount: today.length,
      activeCount: active.length,
      lowRatingCount: lowRatings.length
    };
  }, [feedbacks, lowRatings]);

  const chartData = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    feedbacks.forEach(f => {
      if (f.overallRating >= 1 && f.overallRating <= 5) {
        counts[f.overallRating - 1]++;
      }
    });
    return [
      { name: '1 ★', count: counts[0], color: '#991b1b' },
      { name: '2 ★', count: counts[1], color: '#b91c1c' },
      { name: '3 ★', count: counts[2], color: '#b45309' },
      { name: '4 ★', count: counts[3], color: '#d97706' },
      { name: '5 ★', count: counts[4], color: '#f59e0b' },
    ];
  }, [feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(f => {
      const matchesSearch = 
        f.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.mobileNumber.includes(searchTerm) ||
        (f.comment && f.comment.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesRating = filterRating === 'all' || f.overallRating === filterRating;
      
      return matchesSearch && matchesRating;
    });
  }, [feedbacks, searchTerm, filterRating]);

  const handleAction = async (id: string, action: 'archive' | 'hide' | 'delete') => {
    try {
      if (action === 'delete') {
        if (window.confirm('Permanently delete this feedback?')) {
          await deleteFeedback(id);
          fetchData();
        }
      } else {
        await updateFeedbackStatus(id, action === 'archive' ? 'archived' : 'hidden');
        fetchData();
      }
    } catch (e) {
      alert("Database error. Is your server running?");
    }
  };

  const clearAllAlerts = async () => {
    if (lowRatings.length === 0) return;
    if (window.confirm(`Dismiss ${lowRatings.length} alerts?`)) {
      setIsClearing(true);
      const ids = lowRatings.map(f => f.id);
      await updateMultipleFeedbackStatus(ids, 'archived');
      await fetchData();
      setShowAlerts(false);
      setIsClearing(false);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateRestaurant(restaurantId, { 
        password: settingsData.password,
        instagramUrl: settingsData.instagramUrl,
        facebookUrl: settingsData.facebookUrl,
        websiteUrl: settingsData.websiteUrl
      });
      setSettingsSuccess(true);
      fetchData();
      setTimeout(() => {
        setSettingsSuccess(false);
        setShowSettingsModal(false);
      }, 1500);
    } catch (e) {
      alert("Settings update failed. Check server connection.");
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-16">
      {/* Backend Status Warning */}
      {!isOnline && (
        <div className="bg-rose-600 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg animate-bounce no-print">
           <div className="flex items-center gap-3 font-bold uppercase tracking-widest text-xs">
              <WifiOff size={20} /> DB Connection Lost: Is your Windows Server active?
           </div>
           <button onClick={fetchData} className="bg-white/20 px-4 py-2 rounded-xl text-[10px] font-black hover:bg-white/30 transition-all">Retry Link</button>
        </div>
      )}

      {/* Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-3xl border border-amber-100 shadow-sm relative overflow-visible">
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-800 flex items-center justify-center font-bold text-white shadow-lg overflow-hidden border border-amber-900/10 relative">
                  {restaurant?.logoUrl ? (
                    <img src={restaurant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : 'Owner'}
                  <div className={`absolute bottom-1 right-1 w-3 h-3 rounded-full border-2 border-white ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
              </div>
              <div>
                <h1 className="text-3xl font-serif font-bold text-[#4a2c2a]">{restaurant?.name || 'Control Center'}</h1>
                <div className="flex items-center gap-2">
                   <p className="text-amber-800/60 font-medium text-xs">Node: {restaurantId.slice(0,8)}</p>
                   <span className={`flex items-center gap-1 text-[9px] font-black uppercase tracking-widest ${isOnline ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isOnline ? <Wifi size={10}/> : <WifiOff size={10}/>} {isOnline ? 'Synced' : 'Offline'}
                   </span>
                </div>
              </div>
           </div>
           
           <nav className="hidden lg:flex items-center bg-amber-50 p-1.5 rounded-2xl ml-8">
              <button 
                onClick={() => setActiveTab('monitor')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'monitor' ? 'bg-white text-amber-900 shadow-sm' : 'text-amber-900/40 hover:text-amber-900'}`}
              >
                <LayoutDashboard size={16} /> Live Feed
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'reports' ? 'bg-white text-amber-900 shadow-sm' : 'text-amber-900/40 hover:text-amber-900'}`}
              >
                <FilePieChart size={16} /> Reports
              </button>
              <button 
                onClick={() => setActiveTab('qr')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'qr' ? 'bg-white text-amber-900 shadow-sm' : 'text-amber-900/40 hover:text-amber-900'}`}
              >
                <QrCode size={16} /> QR Tools
              </button>
           </nav>
        </div>
        
        <div className="flex items-center justify-end gap-3">
          <div className="relative">
            <button 
              onClick={() => setShowAlerts(!showAlerts)}
              className={`p-3 rounded-xl transition-all shadow-sm border ${stats.lowRatingCount > 0 ? 'bg-rose-100 text-rose-700 border-rose-200 animate-pulse' : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'}`}
              title="Alerts"
            >
              <Bell size={20} />
              {stats.lowRatingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                  {stats.lowRatingCount}
                </span>
              )}
            </button>
            
            {showAlerts && (
              <>
                <div className="md:hidden fixed inset-0 bg-black/20 z-[49]" onClick={() => setShowAlerts(false)} />
                <div className="fixed inset-x-4 top-24 md:absolute md:inset-auto md:right-0 md:mt-3 md:w-80 bg-white rounded-2xl shadow-2xl border border-amber-100 z-50 p-4">
                  <div className="flex items-center justify-between mb-4 border-b pb-2">
                    <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                      <AlertTriangle size={16} className="text-rose-600" /> Notifications
                    </h4>
                    <button onClick={() => setShowAlerts(false)} className="text-gray-400 hover:text-gray-600 p-1"><X size={18}/></button>
                  </div>
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {lowRatings.length === 0 ? (
                      <p className="text-xs text-center text-gray-400 py-4">No alerts found.</p>
                    ) : (
                      lowRatings.map(f => (
                        <div key={f.id} className="p-3 bg-rose-50 rounded-xl border border-rose-100 text-xs">
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-rose-900">{f.customerName}</span>
                            <span className="bg-rose-600 text-white px-1.5 py-0.5 rounded text-[10px] font-black">{f.overallRating} ★</span>
                          </div>
                          <p className="text-rose-800/70 italic mt-1 line-clamp-1">{f.comment || 'No details'}</p>
                        </div>
                      ))
                    )}
                  </div>
                  {lowRatings.length > 0 && (
                    <button 
                      onClick={clearAllAlerts}
                      disabled={isClearing}
                      className="w-full mt-4 py-3 bg-rose-600 text-white text-[11px] font-black uppercase tracking-widest rounded-lg"
                    >
                      {isClearing ? 'Clearing...' : 'Dismiss All'}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <button onClick={() => setShowSettingsModal(true)} className="p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors shadow-sm"><Settings size={20} /></button>
          <button onClick={onLogout} className="flex items-center gap-2 bg-rose-50 text-rose-700 px-4 py-3 rounded-xl border border-rose-100 font-bold hover:bg-rose-100 shadow-sm"><LogOut size={20} /><span className="hidden sm:inline">Exit</span></button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 text-center">
           <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-600 border-t-transparent mx-auto mb-4"></div>
           <p className="text-[10px] font-black uppercase tracking-widest text-amber-800/40">Syncing Node Data...</p>
        </div>
      ) : activeTab === 'monitor' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={<Users size={24} />} label="Total Reviews" value={stats.total} color="bg-[#4a2c2a]" />
            <StatCard icon={<Star size={24} />} label="Average Grade" value={stats.average} color="bg-amber-600" suffix="/ 5.0" />
            <StatCard icon={<AlertTriangle size={24} />} label="Critical Issues" value={stats.lowRatingCount} color={stats.lowRatingCount > 0 ? "bg-rose-600" : "bg-amber-800"} />
            <StatCard icon={<TrendingUp size={24} />} label="Live Signals" value={stats.activeCount} color="bg-amber-900" />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-amber-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-serif font-bold text-[#4a2c2a] flex items-center gap-3"><BarChart3 size={24} className="text-amber-600" /> Trends</h3>
                <button onClick={fetchData} className="text-amber-800/40 hover:text-amber-600 p-2"><RefreshCcw size={20} /></button>
              </div>
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef3c7" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#fffbeb'}} contentStyle={{borderRadius: '16px', border: '1px solid #fde68a'}} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-amber-100 overflow-hidden">
            <div className="p-8 border-b border-amber-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <h3 className="text-xl font-serif font-bold text-[#4a2c2a]">Review Logs</h3>
              <div className="flex flex-col lg:flex-row items-center gap-4 w-full md:w-auto">
                <input type="text" placeholder="Search customer..." className="w-full lg:w-64 px-4 py-3 rounded-xl border border-amber-100 bg-amber-50/20 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <select className="w-full lg:w-auto px-4 py-3 rounded-xl border border-amber-100 bg-white text-sm font-bold" value={filterRating} onChange={(e) => setFilterRating(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
                  <option value="all">All Grades</option>
                  <option value="5">Excellent (5★)</option>
                  <option value="4">Great (4★)</option>
                  <option value="3">Good (3★)</option>
                  <option value="2">Low (2★)</option>
                  <option value="1">Critical (1★)</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-amber-50/50 text-[10px] font-black text-amber-800 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-5">Customer</th>
                    <th className="px-8 py-5">Ratings</th>
                    <th className="px-8 py-5">Comment</th>
                    <th className="px-8 py-5">Logged At</th>
                    <th className="px-8 py-5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-50">
                  {filteredFeedbacks.length === 0 ? (
                    <tr><td colSpan={5} className="px-8 py-10 text-center text-slate-300 italic">No feedbacks match your criteria.</td></tr>
                  ) : filteredFeedbacks.map((item) => (
                    <tr key={item.id} className={`hover:bg-amber-50/30 transition-colors ${item.overallRating <= 2 ? 'bg-rose-50/40' : ''}`}>
                      <td className="px-8 py-5 font-bold text-gray-900">{item.customerName}<br/><span className="text-[10px] text-amber-700 font-mono">{item.mobileNumber}</span></td>
                      <td className="px-8 py-5"><span className="bg-amber-50 text-amber-900 px-3 py-1 rounded-full text-xs font-black border border-amber-200">{item.overallRating} ★</span></td>
                      <td className="px-8 py-5 text-sm italic line-clamp-2 max-w-xs">{item.comment || 'N/A'}</td>
                      <td className="px-8 py-5 text-xs text-gray-400">{new Date(item.createdAt).toLocaleDateString()}<br/>{new Date(item.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td>
                      <td className="px-8 py-5 text-center">
                        <button onClick={() => handleAction(item.id, 'delete')} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : activeTab === 'reports' ? (
        <ReportsPanel feedbacks={feedbacks} restaurantName={restaurant?.name} />
      ) : (
        <div className="bg-white p-12 rounded-[3rem] border border-amber-100 shadow-sm max-w-2xl mx-auto">
           {restaurant && <QRCodeTool restaurantSlug={restaurant.slug} restaurantName={restaurant.name} logoUrl={restaurant.logoUrl} />}
        </div>
      )}

      {showSettingsModal && (
        <div className="fixed inset-0 bg-[#4a2c2a]/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-8 md:p-10 relative shadow-4xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#4a2c2a]">Portal Guard & Settings</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-800/40">Owner Configuration</p>
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="p-2 hover:bg-amber-50 rounded-full transition-colors"><X size={24}/></button>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-8">
              <div className="space-y-6">
                <div className="flex items-center gap-3 border-b border-amber-100 pb-2">
                   <Lock size={18} className="text-amber-600" />
                   <h3 className="text-sm font-black uppercase tracking-widest text-amber-900">Security</h3>
                </div>
                
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-amber-800 mb-1 block">Change Dashboard Password</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-4 border border-amber-100 rounded-2xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold" 
                    value={settingsData.password} 
                    onChange={(e) => setSettingsData({ ...settingsData, password: e.target.value })} 
                    required 
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 border-b border-amber-100 pb-2">
                   <Globe size={18} className="text-amber-600" />
                   <h3 className="text-sm font-black uppercase tracking-widest text-amber-900">Social Presence</h3>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-800 mb-1 block">Instagram Link</label>
                    <div className="relative">
                      <Instagram size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" />
                      <input 
                        type="url" 
                        placeholder="https://instagram.com/yourhandle"
                        className="w-full pl-12 pr-4 py-4 border border-amber-100 rounded-2xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-sm" 
                        value={settingsData.instagramUrl} 
                        onChange={(e) => setSettingsData({ ...settingsData, instagramUrl: e.target.value })} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-800 mb-1 block">Facebook Link</label>
                    <div className="relative">
                      <Facebook size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" />
                      <input 
                        type="url" 
                        placeholder="https://facebook.com/yourpage"
                        className="w-full pl-12 pr-4 py-4 border border-amber-100 rounded-2xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-sm" 
                        value={settingsData.facebookUrl} 
                        onChange={(e) => setSettingsData({ ...settingsData, facebookUrl: e.target.value })} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-amber-800 mb-1 block">Website Link</label>
                    <div className="relative">
                      <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" />
                      <input 
                        type="url" 
                        placeholder="https://yourwebsite.com"
                        className="w-full pl-12 pr-4 py-4 border border-amber-100 rounded-2xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all text-sm" 
                        value={settingsData.websiteUrl} 
                        onChange={(e) => setSettingsData({ ...settingsData, websiteUrl: e.target.value })} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {settingsSuccess && (
                <div className="p-4 bg-emerald-50 text-emerald-700 text-xs rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 animate-in fade-in zoom-in">
                  <Check size={16}/> Cloud Sync Complete
                </div>
              )}

              <button 
                type="submit" 
                className="w-full py-5 bg-[#4a2c2a] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-amber-900/10 hover:bg-[#5d3a38] transition-all flex items-center justify-center gap-3"
              >
                <Save size={20} className="text-amber-400"/> Save Configuration
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, color: string, suffix?: string }> = ({ icon, label, value, color, suffix }) => (
  <div className="bg-white p-8 rounded-3xl shadow-sm border border-amber-100 flex items-center gap-6">
    <div className={`${color} p-4 rounded-2xl text-white`}>{icon}</div>
    <div><p className="text-[10px] font-black text-amber-300 uppercase tracking-widest mb-1">{label}</p><div className="flex items-baseline gap-1"><h4 className="text-3xl font-serif font-bold text-[#4a2c2a]">{value}</h4>{suffix && <span className="text-[10px] text-amber-800 font-bold">{suffix}</span>}</div></div>
  </div>
);

export default AdminDashboard;

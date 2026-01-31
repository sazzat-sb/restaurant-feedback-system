
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Plus, Search, LogOut, Trash2, 
  RefreshCcw, ShieldCheck, ExternalLink, Activity, 
  Settings, X, Store, Check, AlertCircle, Calendar,
  Star, Users, Database, ShieldAlert, Key, Zap,
  LayoutDashboard, FileBarChart
} from 'lucide-react';
import { Restaurant, Feedback } from '../types';
import { getRestaurants, createRestaurant, updateRestaurant, deleteRestaurant, getFeedbacks } from '../store';
import SuperReportsPanel from './SuperReportsPanel';

interface SuperAdminDashboardProps {
  onLogout: () => void;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'nodes' | 'analytics'>('nodes');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [allFeedbacks, setAllFeedbacks] = useState<Feedback[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Restaurant State
  const [newRes, setNewRes] = useState({
    name: '',
    logoUrl: '',
    username: '',
    password: '',
    subscriptionDays: 30
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [resList, feedList] = await Promise.all([
        getRestaurants(),
        getFeedbacks()
      ]);
      setRestaurants(resList);
      setAllFeedbacks(feedList);
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = useMemo(() => {
    const active = restaurants.filter(r => r.isActive).length;
    const avgRating = allFeedbacks.length > 0 
      ? allFeedbacks.reduce((acc, f) => acc + f.overallRating, 0) / allFeedbacks.length 
      : 0;

    return {
      totalRestaurants: restaurants.length,
      activeRestaurants: active,
      totalReviews: allFeedbacks.length,
      globalAverage: avgRating.toFixed(1)
    };
  }, [restaurants, allFeedbacks]);

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const generateSlug = (name: string) => {
    const baseSlug = name.toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    return baseSlug || 'restaurant-' + Math.floor(Math.random() * 1000);
  };

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    
    try {
      const slug = generateSlug(newRes.name);
      const subEnd = new Date();
      subEnd.setDate(subEnd.getDate() + (newRes.subscriptionDays || 30));

      const result = await createRestaurant({
        name: newRes.name,
        slug,
        logoUrl: newRes.logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=200',
        username: newRes.username,
        password: newRes.password,
        isActive: true,
        subscriptionEnd: subEnd.toISOString()
      });

      if (result) {
        await fetchData();
        setShowAddModal(false);
        setNewRes({ name: '', logoUrl: '', username: '', password: '', subscriptionDays: 30 });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to deploy node. Check if username/slug already exists.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    await updateRestaurant(id, { isActive: !currentStatus });
    fetchData();
  };

  const resetPassword = async (id: string) => {
    const newPass = Math.random().toString(36).slice(-8);
    if (window.confirm(`Reset password for this owner to: ${newPass}?`)) {
      await updateRestaurant(id, { password: newPass });
      fetchData();
      alert(`New Password: ${newPass}\nPlease share this with the owner.`);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('CRITICAL: This will delete the restaurant and ALL its reviews permanently. Continue?')) {
      await deleteRestaurant(id);
      fetchData();
    }
  };

  return (
    <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-10 pb-24">
      {/* Header Panel */}
      <div className="bg-[#0f172a] text-white p-10 rounded-[3rem] border border-indigo-500/10 shadow-3xl flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden group">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px] group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] group-hover:scale-110 transition-transform duration-1000"></div>
        
        <div className="flex items-center gap-6 relative">
          <div className="w-20 h-20 rounded-[2rem] bg-indigo-600/20 border border-indigo-400/20 flex items-center justify-center shadow-inner">
            <ShieldAlert size={40} className="text-indigo-400" />
          </div>
          <div>
            <h1 className="text-4xl font-serif font-bold tracking-tight">Cloud Control</h1>
            <p className="text-indigo-300/40 text-[10px] uppercase tracking-[0.4em] font-black mt-2">Global SaaS Administration</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 relative">
           <nav className="flex items-center bg-white/5 p-1 rounded-2xl mr-4 border border-white/10">
              <button 
                onClick={() => setActiveTab('nodes')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'nodes' ? 'bg-indigo-600 text-white shadow-xl' : 'text-indigo-200/40 hover:text-indigo-200'}`}
              >
                <LayoutDashboard size={16} /> Nodes
              </button>
              <button 
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-xl' : 'text-indigo-200/40 hover:text-indigo-200'}`}
              >
                <FileBarChart size={16} /> Global Reports
              </button>
           </nav>
           <button onClick={onLogout} className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-rose-500/20 transition-all">
              <LogOut size={16} /> Disconnect
           </button>
        </div>
      </div>

      {activeTab === 'nodes' ? (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlobalStatCard icon={<Zap className="text-indigo-400"/>} label="System Nodes" value={stats.totalRestaurants} detail={`${stats.activeRestaurants} Live Instances`} />
            <GlobalStatCard icon={<Database className="text-emerald-400"/>} label="Global Records" value={stats.totalReviews} detail="Synced Across Cloud" />
            <GlobalStatCard icon={<Star className="text-amber-400"/>} label="Network Satisfaction" value={stats.globalAverage} detail="Global Average Grade" />
            <GlobalStatCard icon={<Activity className="text-blue-400"/>} label="Realtime Signals" value="99.9%" detail="Node Latency: 12ms" />
          </div>

          {/* Main Management Area */}
          <div className="bg-white rounded-[3rem] shadow-sm border border-indigo-50 overflow-hidden">
            <div className="p-10 border-b border-indigo-50 flex flex-col lg:flex-row justify-between items-center gap-8 bg-indigo-50/20">
              <div>
                <h3 className="text-2xl font-serif font-bold text-slate-900 flex items-center gap-3">
                   <Store size={28} className="text-indigo-600" /> Infrastructure Directory
                </h3>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">Node Management & Subscriptions</p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                <div className="relative flex-grow lg:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search by Node ID or Slug..." 
                    className="w-full pl-12 pr-6 py-4 bg-white border border-indigo-100 rounded-2xl outline-none text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                  />
                </div>
                <button 
                  onClick={() => { setErrorMsg(''); setShowAddModal(true); }} 
                  className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all"
                >
                   <Plus size={18} /> Deploy New Node
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  <tr>
                    <th className="px-10 py-6">Restaurant Node</th>
                    <th className="px-10 py-6">Gateway Slug</th>
                    <th className="px-10 py-6">Owner Credentials</th>
                    <th className="px-10 py-6">Subscription End</th>
                    <th className="px-10 py-6">State</th>
                    <th className="px-10 py-6 text-center">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                    <tr><td colSpan={6} className="px-10 py-24 text-center text-indigo-400 font-bold italic animate-pulse">Scanning cloud nodes...</td></tr>
                  ) : filteredRestaurants.length === 0 ? (
                    <tr><td colSpan={6} className="px-10 py-24 text-center text-slate-300 italic">No active nodes found matching parameters.</td></tr>
                  ) : (
                    filteredRestaurants.map((res) => (
                      <tr key={res.id} className="hover:bg-indigo-50/10 transition-colors group">
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 p-0.5 border border-slate-200 overflow-hidden shadow-sm">
                               <img src={res.logoUrl} alt={res.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <div className="font-black text-slate-900">{res.name}</div>
                              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{allFeedbacks.filter(f => f.restaurantId === res.id).length} Reviews Logged</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-2">
                             <code className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-black">/{res.slug}</code>
                             <button onClick={() => window.open(`/${res.slug}`, '_blank')} className="p-2 text-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><ExternalLink size={14}/></button>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                               <Users size={12} className="text-slate-300"/> {res.username}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                               <Key size={12} className="text-slate-300"/> {res.password}
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                            <Calendar size={14} className="text-indigo-400" />
                            {res.subscriptionEnd ? new Date(res.subscriptionEnd).toLocaleDateString() : 'Lifetime'}
                          </div>
                        </td>
                        <td className="px-10 py-6">
                          <button 
                            onClick={() => toggleStatus(res.id, res.isActive)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${res.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full ${res.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                            {res.isActive ? 'Active' : 'Offline'}
                          </button>
                        </td>
                        <td className="px-10 py-6">
                          <div className="flex justify-center gap-2 opacity-40 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => resetPassword(res.id)} className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Reset Owner Pass"><RefreshCcw size={18}/></button>
                            <button onClick={() => handleDelete(res.id)} className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all" title="Terminate Node"><Trash2 size={18}/></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <SuperReportsPanel restaurants={restaurants} allFeedbacks={allFeedbacks} />
      )}

      {/* Deploy Node Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 md:p-14 relative shadow-4xl animate-in zoom-in duration-300">
            <button onClick={() => setShowAddModal(false)} className="absolute top-8 right-8 p-3 text-slate-300 hover:text-slate-950 hover:bg-slate-50 rounded-2xl transition-all"><X size={28}/></button>
            <div className="mb-10 text-center">
              <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-600/40">
                 <Plus size={40} />
              </div>
              <h2 className="text-3xl font-serif font-bold text-slate-900">Configure Node</h2>
              <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-[0.3em] font-black">Provisioning New Restaurant Portal</p>
            </div>

            {errorMsg && (
              <div className="mb-6 bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-bold animate-shake">
                <AlertCircle size={20} />
                <span>{errorMsg}</span>
              </div>
            )}
            
            <form onSubmit={handleAddRestaurant} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Restaurant Identity</label>
                  <input type="text" className="w-full px-6 py-4 border border-indigo-50 bg-slate-50/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 font-bold transition-all" placeholder="e.g. Al Arabian Grill" value={newRes.name} onChange={(e) => setNewRes({...newRes, name: e.target.value})} required />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Brand Asset (Logo URL)</label>
                  <input type="url" className="w-full px-6 py-4 border border-indigo-50 bg-slate-50/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 transition-all" placeholder="https://..." value={newRes.logoUrl} onChange={(e) => setNewRes({...newRes, logoUrl: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Owner Username</label>
                  <input type="text" className="w-full px-6 py-4 border border-indigo-50 bg-slate-50/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 font-bold transition-all" placeholder="admin_name" value={newRes.username} onChange={(e) => setNewRes({...newRes, username: e.target.value})} required />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Master Password</label>
                  <input type="text" className="w-full px-6 py-4 border border-indigo-50 bg-slate-50/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 font-bold transition-all" placeholder="secure_pass" value={newRes.password} onChange={(e) => setNewRes({...newRes, password: e.target.value})} required />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Contract Validity (Days)</label>
                  <div className="relative">
                    <Zap size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-indigo-400" />
                    <input type="number" className="w-full pl-14 pr-6 py-4 border border-indigo-50 bg-slate-50/50 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 font-black transition-all" value={newRes.subscriptionDays} onChange={(e) => setNewRes({...newRes, subscriptionDays: Number(e.target.value)})} />
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-2xl ${isSubmitting ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'}`}
                >
                   {isSubmitting ? 'Processing Infrastructure...' : 'Authenticate & Deploy Node'} 
                   {!isSubmitting && <ShieldCheck size={20}/>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const GlobalStatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, detail: string }> = ({ icon, label, value, detail }) => (
  <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-indigo-50 flex flex-col gap-6 relative overflow-hidden group hover:shadow-xl transition-all duration-500">
    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-30 group-hover:scale-110 transition-transform"></div>
    <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center relative shadow-inner">{icon}</div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{label}</p>
      <h4 className="text-4xl font-serif font-bold text-slate-900">{value}</h4>
      <p className="text-[10px] text-indigo-600 mt-2 font-black uppercase tracking-widest">{detail}</p>
    </div>
  </div>
);

export default SuperAdminDashboard;

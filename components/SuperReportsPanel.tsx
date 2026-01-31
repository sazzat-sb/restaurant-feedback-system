
import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, PieChart, Pie, Cell, AreaChart, Area, ComposedChart
} from 'recharts';
import { 
  ShieldCheck, TrendingUp, Users, Zap, Globe, 
  AlertTriangle, CreditCard, Activity, Calendar,
  Download, Filter, ChevronRight, BarChart3, Database, Store,
  Star, Target, Clock, DollarSign, ArrowUpRight, TrendingDown
} from 'lucide-react';
import { Restaurant, Feedback } from '../types';

interface SuperReportsPanelProps {
  restaurants: Restaurant[];
  allFeedbacks: Feedback[];
}

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const SuperReportsPanel: React.FC<SuperReportsPanelProps> = ({ restaurants, allFeedbacks }) => {
  const [activeView, setActiveView] = useState<'overview' | 'usage' | 'quality' | 'business'>('overview');

  // --- Core Aggregations ---
  const now = new Date();
  
  const platformStats = useMemo(() => {
    const active = restaurants.filter(r => r.isActive).length;
    const inactive = restaurants.length - active;
    const expired = restaurants.filter(r => r.subscriptionEnd && new Date(r.subscriptionEnd) < now).length;
    const globalAvg = allFeedbacks.length > 0 
      ? (allFeedbacks.reduce((acc, f) => acc + f.overallRating, 0) / allFeedbacks.length).toFixed(1)
      : '0.0';

    return {
      totalNodes: restaurants.length,
      activeNodes: active,
      inactiveNodes: inactive,
      expiredLicenses: expired,
      globalRating: globalAvg,
      totalFeedback: allFeedbacks.length,
      estimatedMRR: (active * 29).toLocaleString() // Placeholder pricing $29/mo
    };
  }, [restaurants, allFeedbacks]);

  // --- Growth Trend Data ---
  const growthData = useMemo(() => {
    const map = new Map();
    // Simplified: Group by month/year of creation
    restaurants.forEach(r => {
      const d = new Date(r.createdAt);
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      map.set(label, (map.get(label) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [restaurants]);

  // --- Performance Rankings ---
  const rankings = useMemo(() => {
    return restaurants.map(r => {
      const feeds = allFeedbacks.filter(f => f.restaurantId === r.id);
      const avg = feeds.length > 0 ? (feeds.reduce((acc, f) => acc + f.overallRating, 0) / feeds.length) : 0;
      const criticalCount = feeds.filter(f => f.overallRating <= 2).length;
      const riskScore = feeds.length > 0 ? (criticalCount / feeds.length * 100).toFixed(0) : 0;
      
      return {
        id: r.id,
        name: r.name,
        avg: Number(avg.toFixed(1)),
        volume: feeds.length,
        risk: Number(riskScore)
      };
    }).sort((a, b) => b.avg - a.avg);
  }, [restaurants, allFeedbacks]);

  // --- Sentiment Dist ---
  const sentimentDistribution = useMemo(() => {
    const dist = [
      { name: '⭐ 5', count: 0, color: '#059669' },
      { name: '⭐ 4', count: 0, color: '#10b981' },
      { name: '⭐ 3', count: 0, color: '#f59e0b' },
      { name: '⭐ 2', count: 0, color: '#ef4444' },
      { name: '⭐ 1', count: 0, color: '#991b1b' }
    ];
    allFeedbacks.forEach(f => {
      if (f.overallRating >= 1 && f.overallRating <= 5) {
        dist[5 - f.overallRating].count++;
      }
    });
    return dist;
  }, [allFeedbacks]);

  const handleExport = () => {
    const headers = ['Restaurant', 'Active', 'Subscription End', 'Total Feedback', 'Avg Rating'];
    const rows = restaurants.map(r => {
      const feeds = allFeedbacks.filter(f => f.restaurantId === r.id);
      const avg = feeds.length > 0 ? (feeds.reduce((acc, f) => acc + f.overallRating, 0) / feeds.length).toFixed(1) : '0.0';
      return [
        r.name,
        r.isActive ? 'Yes' : 'No',
        r.subscriptionEnd ? new Date(r.subscriptionEnd).toLocaleDateString() : 'N/A',
        feeds.length,
        avg
      ];
    });
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `Global_Platform_Audit_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* SaaS Dashboard Header */}
      <div className="bg-[#0f172a] p-8 md:p-12 rounded-[3.5rem] border border-indigo-500/20 shadow-3xl text-white flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        <div className="flex items-center gap-8 relative">
           <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-400/20 flex items-center justify-center shadow-inner">
              <Globe size={40} className="text-indigo-400" />
           </div>
           <div>
              <h2 className="text-3xl font-serif font-bold tracking-tight">Global SaaS Intelligence</h2>
              <div className="flex items-center gap-4 mt-2">
                 <div className="flex items-center gap-1.5 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-300">System Healthy</span>
                 </div>
                 <span className="text-[10px] text-indigo-300/40 uppercase font-black tracking-widest">v2.5.0 Production</span>
              </div>
           </div>
        </div>
        
        <div className="flex items-center gap-4 relative">
           <button onClick={handleExport} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-indigo-600/20 transition-all flex items-center gap-3">
              <Download size={16} /> Platform Audit
           </button>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex items-center justify-center">
         <div className="bg-white p-1.5 rounded-[2rem] border border-indigo-50 shadow-sm flex flex-wrap justify-center gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: <Database size={14}/> },
              { id: 'usage', label: 'Usage', icon: <Activity size={14}/> },
              { id: 'quality', label: 'Risk/Quality', icon: <ShieldCheck size={14}/> },
              { id: 'business', label: 'Business', icon: <DollarSign size={14}/> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id as any)}
                className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeView === tab.id ? 'bg-[#0f172a] text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
         </div>
      </div>

      {activeView === 'overview' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <ReportCard label="Total Nodes" value={platformStats.totalNodes} detail="Platform Capacity" icon={<Store className="text-indigo-400"/>} color="bg-indigo-50"/>
              <ReportCard label="Platform Grade" value={platformStats.globalRating} detail="Avg Rating (Global)" icon={<Star className="text-amber-400"/>} color="bg-amber-50"/>
              <ReportCard label="Global Volume" value={platformStats.totalFeedback} detail="Total Transactions" icon={<Zap className="text-emerald-400"/>} color="bg-emerald-50"/>
              <ReportCard label="Active SaaS" value={platformStats.activeNodes} detail="Live Instances" icon={<Target className="text-blue-400"/>} color="bg-blue-50"/>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm">
                 <h3 className="text-xl font-serif font-bold text-slate-900 mb-8">Node Growth Trend</h3>
                 <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={growthData}>
                          <defs>
                             <linearGradient id="colorNode" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} style={{fontSize: '10px', fontWeight: 'bold'}} />
                          <YAxis axisLine={false} tickLine={false} />
                          <Tooltip />
                          <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fill="url(#colorNode)" name="New Onboardings" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm">
                 <h3 className="text-xl font-serif font-bold text-slate-900 mb-8">System Health Split</h3>
                 <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                          <Pie
                            data={[
                              { name: 'Active', value: platformStats.activeNodes },
                              { name: 'Inactive', value: platformStats.inactiveNodes },
                              { name: 'License Expired', value: platformStats.expiredLicenses }
                            ]}
                            cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={10} dataKey="value"
                          >
                            <Cell fill="#10b981" />
                            <Cell fill="#94a3b8" />
                            <Cell fill="#f43f5e" />
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36}/>
                       </PieChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeView === 'usage' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
           <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm">
              <h3 className="text-xl font-serif font-bold text-slate-900 mb-8">Node Activity Volume</h3>
              <div className="h-[400px]">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rankings.slice(0, 15)} layout="vertical">
                       <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                       <XAxis type="number" hide />
                       <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={140} style={{fontSize: '10px', fontWeight: 'bold'}} />
                       <Tooltip cursor={{fill: 'transparent'}} />
                       <Bar dataKey="volume" fill="#6366f1" radius={[0, 10, 10, 0]} name="Total Feedbacks" />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {activeView === 'quality' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm">
                 <h3 className="text-xl font-serif font-bold text-slate-900 mb-8 flex items-center gap-3">
                    <TrendingDown size={24} className="text-rose-500" /> High-Risk Nodes (Low Rating Ratio)
                 </h3>
                 <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {rankings.filter(r => r.risk > 30).map((node, i) => (
                       <div key={i} className="flex items-center justify-between p-5 bg-rose-50 rounded-2xl border border-rose-100">
                          <div>
                             <p className="text-xs font-black text-slate-900">{node.name}</p>
                             <p className="text-[10px] text-rose-600 font-bold uppercase tracking-widest mt-0.5">{node.risk}% Negativity Ratio</p>
                          </div>
                          <div className="text-right">
                             <p className="text-lg font-serif font-black text-rose-900">{node.avg}★</p>
                             <p className="text-[9px] text-slate-400 font-bold uppercase">Average</p>
                          </div>
                       </div>
                    ))}
                    {rankings.filter(r => r.risk > 30).length === 0 && (
                       <p className="text-sm text-center text-slate-400 py-20 italic">No nodes currently flagged as high-risk.</p>
                    )}
                 </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm">
                 <h3 className="text-xl font-serif font-bold text-slate-900 mb-8">Platform Rating Distribution</h3>
                 <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={sentimentDistribution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} style={{fontSize: '10px', fontWeight: 'bold'}} />
                          <YAxis axisLine={false} tickLine={false} />
                          <Tooltip />
                          <Bar dataKey="count" radius={[10, 10, 0, 0]} name="Global Count">
                             {sentimentDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                          </Bar>
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeView === 'business' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-[#0f172a] p-10 rounded-[3rem] text-white flex flex-col items-center justify-center text-center">
                 <DollarSign size={48} className="text-indigo-400 mb-4" />
                 <h4 className="text-5xl font-serif font-bold">${platformStats.estimatedMRR}</h4>
                 <p className="text-[10px] text-indigo-300/40 uppercase font-black tracking-[0.3em] mt-2">Estimated MRR</p>
              </div>

              <div className="md:col-span-2 bg-white p-10 rounded-[3rem] border border-indigo-50 shadow-sm flex flex-col justify-center">
                 <div className="flex justify-between items-center mb-6">
                    <div>
                       <h3 className="text-xl font-serif font-bold text-slate-900">Subscription Overview</h3>
                       <p className="text-xs text-slate-400">Projected Revenue Insights</p>
                    </div>
                    <ArrowUpRight className="text-emerald-500" size={32} />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                       <p className="text-2xl font-black text-emerald-900">{platformStats.activeNodes}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Active Paid Plans</p>
                    </div>
                    <div className="p-6 bg-rose-50 rounded-2xl border border-rose-100">
                       <p className="text-2xl font-black text-rose-900">{platformStats.expiredLicenses}</p>
                       <p className="text-[9px] font-black uppercase tracking-widest text-rose-600">Pending Renewals</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const ReportCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, detail: string, color: string }> = ({ icon, label, value, detail, color }) => (
  <div className={`bg-white p-8 rounded-[2.5rem] shadow-sm border border-indigo-50 flex flex-col gap-4 group hover:shadow-xl transition-all`}>
    <div className="flex justify-between items-start">
      <div className={`${color} w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform`}>{icon}</div>
      <div className="text-3xl font-serif font-black text-slate-900">{value}</div>
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-[10px] text-indigo-600 mt-1 font-bold">{detail}</p>
    </div>
  </div>
);

export default SuperReportsPanel;


import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  FileText, TrendingUp, Calendar, Users, Clock, 
  Download, PieChart as PieIcon, BarChart3, ChevronRight,
  Filter, Star, Zap, ShoppingBag
} from 'lucide-react';
import { Feedback } from '../types';
import AIInsights from './AIInsights';

interface ReportsPanelProps {
  feedbacks: Feedback[];
  restaurantName?: string;
}

const COLORS = ['#991b1b', '#b91c1c', '#b45309', '#d97706', '#f59e0b', '#059669', '#10b981'];

const ReportsPanel: React.FC<ReportsPanelProps> = ({ feedbacks, restaurantName }) => {
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const filteredFeedbacks = useMemo(() => {
    if (!dateRange.start || !dateRange.end) return feedbacks;
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    end.setHours(23, 59, 59);
    return feedbacks.filter(f => {
      const d = new Date(f.createdAt);
      return d >= start && d <= end;
    });
  }, [feedbacks, dateRange]);

  // --- 1. Core Rating Metrics ---
  const coreMetrics = useMemo(() => {
    const total = filteredFeedbacks.length;
    if (total === 0) return { food: 0, service: 0, hygiene: 0, overall: 0 };
    return {
      food: (filteredFeedbacks.reduce((acc, f) => acc + f.foodRating, 0) / total).toFixed(1),
      service: (filteredFeedbacks.reduce((acc, f) => acc + f.serviceRating, 0) / total).toFixed(1),
      hygiene: (filteredFeedbacks.reduce((acc, f) => acc + f.cleanlinessRating, 0) / total).toFixed(1),
      overall: (filteredFeedbacks.reduce((acc, f) => acc + f.overallRating, 0) / total).toFixed(1),
    };
  }, [filteredFeedbacks]);

  // --- 2. Time-Based Trends ---
  const dailyTrends = useMemo(() => {
    const map = new Map();
    filteredFeedbacks.forEach(f => {
      const date = new Date(f.createdAt).toLocaleDateString();
      if (!map.has(date)) map.set(date, { date, count: 0, rating: 0 });
      const entry = map.get(date);
      entry.count++;
      entry.rating += f.overallRating;
    });
    return Array.from(map.values()).map(e => ({
      ...e,
      avgRating: (e.rating / e.count).toFixed(1)
    })).slice(-15); // Last 15 days
  }, [filteredFeedbacks]);

  // --- 3. Shift Analysis ---
  const shiftData = useMemo(() => {
    const shifts = [
      { name: 'Morning (6-12)', count: 0, key: 'morning' },
      { name: 'Afternoon (12-18)', count: 0, key: 'afternoon' },
      { name: 'Night (18-6)', count: 0, key: 'night' }
    ];
    filteredFeedbacks.forEach(f => {
      const hour = new Date(f.createdAt).getHours();
      if (hour >= 6 && hour < 12) shifts[0].count++;
      else if (hour >= 12 && hour < 18) shifts[1].count++;
      else shifts[2].count++;
    });
    return shifts;
  }, [filteredFeedbacks]);

  // --- 4. Customer Behavior ---
  const customerStats = useMemo(() => {
    const phoneMap = new Map();
    filteredFeedbacks.forEach(f => {
      phoneMap.set(f.mobileNumber, (phoneMap.get(f.mobileNumber) || 0) + 1);
    });
    const counts = Array.from(phoneMap.values());
    const repeat = counts.filter(c => c > 1).length;
    const unique = phoneMap.size;
    return [
      { name: 'New Guests', value: unique - repeat },
      { name: 'Returning', value: repeat }
    ];
  }, [filteredFeedbacks]);

  // --- 5. Sentiment Distribution ---
  const sentimentData = useMemo(() => {
    const dist = [
      { name: 'Positive (4-5★)', count: 0, color: '#059669' },
      { name: 'Neutral (3★)', count: 0, color: '#d97706' },
      { name: 'Negative (1-2★)', count: 0, color: '#991b1b' }
    ];
    filteredFeedbacks.forEach(f => {
      if (f.overallRating >= 4) dist[0].count++;
      else if (f.overallRating === 3) dist[1].count++;
      else dist[2].count++;
    });
    return dist;
  }, [filteredFeedbacks]);

  const handleExport = () => {
    const headers = ['Date', 'Name', 'Phone', 'Overall', 'Food', 'Service', 'Hygiene', 'Comment'];
    const rows = filteredFeedbacks.map(f => [
      new Date(f.createdAt).toLocaleString(),
      f.customerName,
      f.mobileNumber,
      f.overallRating,
      f.foodRating,
      f.serviceRating,
      f.cleanlinessRating,
      f.comment || ''
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `Full_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Report Controls */}
      <div className="bg-white p-6 rounded-[2rem] border border-amber-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-xl">
             <Filter className="text-amber-700" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-serif">Report Filters</h2>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Target Specific Date Intervals</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <input 
            type="date" 
            className="px-4 py-2 border border-amber-100 rounded-xl text-xs font-bold" 
            value={dateRange.start}
            onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
          />
          <span className="text-amber-200"><ChevronRight size={16}/></span>
          <input 
            type="date" 
            className="px-4 py-2 border border-amber-100 rounded-xl text-xs font-bold"
            value={dateRange.end}
            onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
          />
          <button 
            onClick={handleExport}
            className="bg-amber-800 text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-amber-900 transition-all ml-4"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      <AIInsights feedbacks={filteredFeedbacks} restaurantName={restaurantName} />

      {/* 1. Core Ratings Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard label="Average Overall" value={coreMetrics.overall} icon={<Star className="text-amber-500"/>} trend="Across All Data" />
        <MetricCard label="Food Quality" value={coreMetrics.food} icon={<Zap className="text-blue-500"/>} trend="Gastronomy Score" />
        <MetricCard label="Service Score" value={coreMetrics.service} icon={<Users className="text-indigo-500"/>} trend="Hospitality Grade" />
        <MetricCard label="Hygiene Level" value={coreMetrics.hygiene} icon={<ShoppingBag className="text-emerald-500"/>} trend="Cleanliness Index" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 2. Feedback Volume & Rating Trends */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-amber-100 shadow-sm">
           <h3 className="text-xl font-serif font-bold text-[#4a2c2a] mb-8 flex items-center gap-3">
             <TrendingUp size={24} className="text-amber-600" /> Operational Trends
           </h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={dailyTrends}>
                 <defs>
                   <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#d97706" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef3c7" />
                 <XAxis dataKey="date" hide />
                 <YAxis axisLine={false} tickLine={false} />
                 <Tooltip />
                 <Area type="monotone" dataKey="count" stroke="#d97706" fillOpacity={1} fill="url(#colorCount)" name="Feedback Volume" />
                 <Area type="monotone" dataKey="avgRating" stroke="#4a2c2a" fill="none" name="Avg Rating" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* 3. Sentiment Distribution */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-amber-100 shadow-sm">
           <h3 className="text-xl font-serif font-bold text-[#4a2c2a] mb-8 flex items-center gap-3">
             <PieIcon size={24} className="text-amber-600" /> Sentiment Analysis
           </h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={sentimentData} layout="vertical">
                 <XAxis type="number" hide />
                 <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={120} style={{fontSize: '10px', fontWeight: 'bold'}} />
                 <Tooltip cursor={{fill: 'transparent'}} />
                 <Bar dataKey="count" radius={[0, 10, 10, 0]}>
                   {sentimentData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* 4. Peak Hours / Shift Analysis */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-amber-100 shadow-sm">
           <h3 className="text-xl font-serif font-bold text-[#4a2c2a] mb-8 flex items-center gap-3">
             <Clock size={24} className="text-amber-600" /> Peak Shift Activity
           </h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={shiftData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef3c7" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} style={{fontSize: '10px'}} />
                 <YAxis axisLine={false} tickLine={false} />
                 <Tooltip />
                 <Bar dataKey="count" fill="#4a2c2a" radius={[10, 10, 0, 0]} name="Review Count" />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* 5. Guest Loyalty Analysis */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-amber-100 shadow-sm">
           <h3 className="text-xl font-serif font-bold text-[#4a2c2a] mb-8 flex items-center gap-3">
             <Users size={24} className="text-amber-600" /> Guest Loyalty
           </h3>
           <div className="h-[300px] flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={customerStats}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={100}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {customerStats.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index + 3 % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip />
                 <Legend verticalAlign="bottom" height={36} />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string, value: string | number, icon: React.ReactNode, trend: string }> = ({ label, value, icon, trend }) => (
  <div className="bg-white p-6 rounded-3xl border border-amber-100 shadow-sm flex flex-col gap-4">
    <div className="flex justify-between items-start">
      <div className="p-3 bg-amber-50 rounded-xl">{icon}</div>
      <div className="text-3xl font-serif font-black text-slate-900">{value}</div>
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-[9px] text-amber-600 font-bold uppercase mt-1">{trend}</p>
    </div>
  </div>
);

export default ReportsPanel;

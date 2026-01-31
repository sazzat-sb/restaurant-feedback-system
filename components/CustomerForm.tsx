
import React, { useState } from 'react';
import { User, Phone, MessageSquare, Send, ShieldCheck, AlertCircle, Heart, Star } from 'lucide-react';
import StarRating from './StarRating';
import { saveFeedback } from '../store';
import { Restaurant } from '../types';

interface CustomerFormProps {
  restaurant: Restaurant;
  onSuccess: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ restaurant, onSuccess }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    mobileNumber: '',
    foodRating: 0,
    serviceRating: 0,
    cleanlinessRating: 0,
    overallRating: 0,
    comment: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Check if restaurant is active and subscription is still valid
  const isSubscriptionExpired = restaurant.subscriptionEnd && new Date(restaurant.subscriptionEnd) < new Date();
  const isPortalOpen = restaurant.isActive && !isSubscriptionExpired;

  if (!isPortalOpen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-rose-50/20">
        <div className="w-24 h-24 bg-rose-100 rounded-full flex items-center justify-center mb-6">
           <AlertCircle size={48} className="text-rose-600" />
        </div>
        <h2 className="text-4xl font-serif font-bold text-slate-900 mb-2">Portal Suspended</h2>
        <p className="text-slate-500 mt-2 max-w-xs mx-auto text-lg leading-relaxed">
           This restaurant's feedback portal is currently offline. Please contact management for assistance.
        </p>
        <button onClick={() => window.location.href = '/'} className="mt-10 text-xs font-black uppercase tracking-widest text-rose-600 border-b border-rose-600/30 pb-1">Return to Main</button>
      </div>
    );
  }

  const validate = () => {
    const newErrors: string[] = [];
    if (!formData.customerName.trim()) newErrors.push('Your name is required');
    if (!formData.mobileNumber.trim()) newErrors.push('Mobile number is required');
    if (formData.foodRating === 0) newErrors.push('Please rate our food');
    if (formData.serviceRating === 0) newErrors.push('Please rate our service');
    if (formData.cleanlinessRating === 0) newErrors.push('Please rate our hygiene');
    if (formData.overallRating === 0) newErrors.push('A final verdict is needed');
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await saveFeedback({
        ...formData,
        restaurantId: restaurant.id
      });
      if (result) {
        onSuccess();
      } else {
        setErrors(['Cloud transmission failed. Please retry.']);
      }
    } catch (err) {
      setErrors(['Network signal interrupted. Check connection.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8 px-2">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Secure Channel</span>
        </div>
        <button 
          onClick={() => window.location.hash = 'admin'}
          className="text-[10px] uppercase font-black tracking-widest text-slate-400 hover:text-amber-800 flex items-center gap-2 transition-all"
        >
          <ShieldCheck size={14} /> Owner Portal
        </button>
      </div>

      <div className="bg-white rounded-[3.5rem] shadow-3xl overflow-hidden border border-amber-100/30 relative">
        <div className="bg-[#4a2c2a] pt-16 pb-12 px-10 text-center text-white relative group">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/20 to-transparent"></div>
          
          <div className="flex justify-center mb-8 relative">
            <div className="w-36 h-36 rounded-[2.5rem] bg-white p-3 shadow-2xl border-4 border-amber-500/20 overflow-hidden flex items-center justify-center transform group-hover:rotate-6 transition-transform duration-500">
              <img 
                src={restaurant.logoUrl} 
                alt={restaurant.name} 
                className="w-full h-full object-cover rounded-[1.5rem]"
              />
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold mb-2 tracking-tight relative">{restaurant.name}</h1>
          <p className="text-amber-400 text-[10px] font-black uppercase tracking-[0.5em] relative">Guest Feedback System</p>
          <div className="mt-8 w-16 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto rounded-full relative"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 md:p-14 space-y-10">
          {errors.length > 0 && (
            <div className="bg-rose-50 border border-rose-100 p-6 rounded-[2rem] animate-in slide-in-from-top-4">
              <ul className="text-rose-600 text-xs font-black uppercase tracking-widest list-none text-center space-y-2">
                {errors.map((err, i) => <li key={i} className="flex items-center justify-center gap-2"><AlertCircle size={14}/> {err}</li>)}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8">
            <div className="group">
              <label className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-300 mb-3 block ml-1 group-focus-within:text-amber-800 transition-colors">Customer Identity</label>
              <div className="relative">
                <User size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-amber-600 transition-colors" />
                <input
                  type="text"
                  placeholder="Enter your name"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50/50 rounded-[1.5rem] border border-slate-100 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300 text-slate-900 font-bold"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>
            </div>
            
            <div className="group">
              <label className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-300 mb-3 block ml-1 group-focus-within:text-amber-800 transition-colors">Contact Link</label>
              <div className="relative">
                <Phone size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-amber-600 transition-colors" />
                <input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50/50 rounded-[1.5rem] border border-slate-100 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all placeholder:text-slate-300 text-slate-900 font-bold"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-4 justify-center mb-4">
               <div className="h-px w-12 bg-amber-100"></div>
               <h3 className="text-2xl font-serif font-bold text-slate-900">Experience Grade</h3>
               <div className="h-px w-12 bg-amber-100"></div>
            </div>
            
            <div className="bg-amber-50/20 p-10 rounded-[2.5rem] border border-amber-100/30 space-y-10">
                <StarRating label="Gastronomy & Flavor" rating={formData.foodRating} onChange={(v) => setFormData({ ...formData, foodRating: v })} required />
                <StarRating label="Service & Hospitality" rating={formData.serviceRating} onChange={(v) => setFormData({ ...formData, serviceRating: v })} required />
                <StarRating label="Hygiene & Ambiance" rating={formData.cleanlinessRating} onChange={(v) => setFormData({ ...formData, cleanlinessRating: v })} required />
                <StarRating label="The Final Verdict" rating={formData.overallRating} onChange={(v) => setFormData({ ...formData, overallRating: v })} required />
            </div>
          </div>

          <div className="group">
            <label className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-300 mb-3 block ml-1 group-focus-within:text-amber-800 transition-colors">Additional Insights</label>
            <div className="relative">
              <MessageSquare size={20} className="absolute left-5 top-6 text-slate-300 group-focus-within:text-amber-600 transition-colors" />
              <textarea
                rows={4}
                placeholder="How can we make your next visit even better?"
                className="w-full pl-14 pr-6 py-5 bg-slate-50/50 rounded-[1.5rem] border border-slate-100 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all resize-none placeholder:text-slate-300 text-slate-900 font-bold"
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-6 rounded-[1.5rem] text-white font-black uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-4 shadow-3xl transition-all transform active:scale-95 group ${
              isSubmitting ? 'bg-amber-400 cursor-not-allowed' : 'bg-[#4a2c2a] hover:bg-[#5d3a38]'
            }`}
          >
            {isSubmitting ? 'Transmitting Data...' : <>Transmit Feedback <Send size={20} className="text-amber-400 group-hover:translate-x-2 transition-transform" /></>}
          </button>
        </form>
      </div>
      
      <p className="mt-12 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
         Thank you for choosing {restaurant.name}. Your voice helps us grow.
      </p>
    </div>
  );
};

export default CustomerForm;

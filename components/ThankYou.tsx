
import React from 'react';
import { CheckCircle2, ArrowLeft, Instagram, Facebook, Globe } from 'lucide-react';
import { Restaurant } from '../types';

interface ThankYouProps {
  restaurant: Restaurant | null;
  onGoBack: () => void;
}

const ThankYou: React.FC<ThankYouProps> = ({ restaurant, onGoBack }) => {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 md:p-14 border border-amber-100 relative overflow-hidden">
        {/* Pattern overlap */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-200 via-amber-600 to-amber-200"></div>
        
        <div className="mb-10 inline-flex items-center justify-center w-28 h-28 bg-amber-50 text-amber-600 rounded-full shadow-inner border-2 border-amber-100 animate-bounce">
          <CheckCircle2 size={56} className="text-[#4a2c2a]" />
        </div>
        
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#4a2c2a] mb-6">
          Thank You Come Again
        </h1>
        
        <p className="text-lg text-amber-900/70 mb-10 leading-relaxed font-medium">
          Your thoughts mean the world to us. We use your feedback to refine every detail at <span className="font-serif font-bold text-[#4a2c2a] border-b-2 border-amber-400">Our Restaurant</span>.
        </p>

        {(restaurant?.instagramUrl || restaurant?.facebookUrl || restaurant?.websiteUrl) && (
          <div className="space-y-6 mb-12">
              <p className="text-[10px] text-amber-800 uppercase tracking-[0.3em] font-black">Stay Connected</p>
              <div className="flex justify-center gap-6">
                  {restaurant?.instagramUrl && (
                    <a 
                      href={restaurant.instagramUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-4 bg-amber-50 rounded-2xl text-[#4a2c2a] hover:text-white hover:bg-[#4a2c2a] transition-all shadow-sm"
                      title="Instagram"
                    >
                        <Instagram size={28} />
                    </a>
                  )}
                  {restaurant?.facebookUrl && (
                    <a 
                      href={restaurant.facebookUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-4 bg-amber-50 rounded-2xl text-[#4a2c2a] hover:text-white hover:bg-[#4a2c2a] transition-all shadow-sm"
                      title="Facebook"
                    >
                        <Facebook size={28} />
                    </a>
                  )}
                  {restaurant?.websiteUrl && (
                    <a 
                      href={restaurant.websiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-4 bg-amber-50 rounded-2xl text-[#4a2c2a] hover:text-white hover:bg-[#4a2c2a] transition-all shadow-sm"
                      title="Website"
                    >
                        <Globe size={28} />
                    </a>
                  )}
              </div>
          </div>
        )}

        <button
          onClick={onGoBack}
          className="inline-flex items-center gap-2 text-amber-800 font-black text-sm uppercase tracking-widest hover:text-amber-600 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> New Submission
        </button>
      </div>
      
      <p className="mt-10 text-amber-900/40 text-[10px] uppercase tracking-widest font-bold">
        We hope to see you again soon
      </p>
    </div>
  );
};

export default ThankYou;

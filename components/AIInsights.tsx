
import React, { useState } from 'react';
import { BrainCircuit, Sparkles, MessageSquareQuote, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Feedback } from '../types';

interface AIInsightsProps {
  feedbacks: Feedback[];
  restaurantName?: string;
}

const AIInsights: React.FC<AIInsightsProps> = ({ feedbacks, restaurantName = "our restaurant" }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateInsights = async () => {
    if (feedbacks.length === 0) return;
    
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Analyze the following customer feedback data for "${restaurantName}" and provide a 3-sentence executive summary including:
        1. Key recurring praise.
        2. Main area for improvement.
        3. Overall sentiment score (1-100).

        Feedbacks: ${feedbacks.map(f => `[Rating: ${f.overallRating}/5, Comment: ${f.comment}]`).join('; ')}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });

      setInsight(response.text || 'Unable to generate insights at this time.');
    } catch (err) {
      console.error(err);
      setInsight('Error connecting to AI service. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#4a2c2a] to-[#2d1b1a] p-8 rounded-[2rem] shadow-xl shadow-amber-900/20 text-white relative overflow-hidden">
      {/* Subtle light effect */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
      
      <div className="flex items-center gap-3 mb-6 relative">
        <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
          <BrainCircuit size={24} className="text-amber-400" />
        </div>
        <div>
           <h3 className="text-xl font-serif font-bold">AI Strategist</h3>
           <p className="text-[10px] text-amber-500 uppercase tracking-widest font-black">Powered by Gemini</p>
        </div>
      </div>

      {!insight ? (
        <div className="space-y-6 relative">
          <p className="text-amber-100/60 text-sm leading-relaxed font-medium">
            Unlock deep intelligence from your customer voices. Our AI automatically detects trends and operational gaps from guest comments.
          </p>
          <button
            onClick={generateInsights}
            disabled={loading || feedbacks.length === 0}
            className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-lg ${
              loading || feedbacks.length === 0
                ? 'bg-white/5 cursor-not-allowed text-white/20'
                : 'bg-amber-500 hover:bg-amber-400 text-[#4a2c2a]'
            }`}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-3 border-[#4a2c2a]/20 border-t-[#4a2c2a] rounded-full animate-spin"></div>
                Analyzing...
              </>
            ) : (
              <>
                Generate Report <Sparkles size={18} />
              </>
            )}
          </button>
          {feedbacks.length === 0 && (
            <p className="text-[9px] text-amber-500/50 text-center uppercase tracking-[0.2em] font-black">
              Requires live feedback data
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
            <MessageSquareQuote size={28} className="text-amber-500/30 mb-4" />
            <p className="text-sm text-amber-50 leading-relaxed italic font-medium">
              "{insight}"
            </p>
          </div>
          <button
            onClick={() => setInsight(null)}
            className="w-full text-[10px] font-black uppercase tracking-[0.3em] text-amber-500/40 hover:text-amber-500 transition-colors flex items-center justify-center gap-2"
          >
            Refresh Analysis <CheckCircle2 size={12} />
          </button>
        </div>
      )}
    </div>
  );
};

export default AIInsights;

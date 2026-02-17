
import React, { useState, useEffect } from 'react';
import { WalletState } from '../types';
import { getFinancialInsights } from '../services/geminiService';

interface FinancialInsightsProps {
  wallet: WalletState;
}

const FinancialInsights: React.FC<FinancialInsightsProps> = ({ wallet }) => {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true);
      const text = await getFinancialInsights(wallet.transactions, wallet.balance);
      setInsights(text);
      setLoading(false);
    };
    fetchInsights();
  }, [wallet.transactions, wallet.balance]);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-3xl p-8 text-white shadow-xl shadow-emerald-50">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold mb-4">Nova AI Coach</h2>
          <p className="text-emerald-50 mb-6">
            Our intelligent algorithms analyze your spending habits to provide personalized advice.
          </p>
          <div className="flex space-x-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex-1">
              <p className="text-xs font-medium text-emerald-200 uppercase mb-1">Health Score</p>
              <p className="text-2xl font-bold">84/100</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex-1">
              <p className="text-xs font-medium text-emerald-200 uppercase mb-1">Savings Rate</p>
              <p className="text-2xl font-bold">18.5%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold text-slate-800">Your Action Plan</h3>
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-slate-400 font-medium">Analyzing your financial footprint...</p>
          </div>
        ) : (
          <div className="prose prose-slate max-w-none">
             <div className="whitespace-pre-wrap text-slate-600 leading-relaxed text-lg">
                {insights}
             </div>
             
             <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <h4 className="font-bold text-slate-800 mb-2">Potential Savings</h4>
                 <p className="text-sm text-slate-500">You could save up to <span className="text-emerald-600 font-bold">$125/month</span> by optimizing your food subscriptions.</p>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <h4 className="font-bold text-slate-800 mb-2">Spending Alert</h4>
                 <p className="text-sm text-slate-500">Transport costs are <span className="text-red-500 font-bold">15% higher</span> than your average this week.</p>
               </div>
             </div>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['Retirement', 'Emergency Fund', 'Travel'].map(goal => (
           <div key={goal} className="bg-white p-6 rounded-3xl border border-slate-200">
             <div className="flex justify-between items-center mb-4">
               <span className="font-bold text-slate-800">{goal}</span>
               <span className="text-xs text-slate-400">75%</span>
             </div>
             <div className="h-2 w-full bg-slate-100 rounded-full mb-3">
               <div className="h-full bg-emerald-500 rounded-full w-3/4"></div>
             </div>
             <p className="text-xs text-slate-500">Targeting $10k by 2025</p>
           </div>
        ))}
      </div>
    </div>
  );
};

export default FinancialInsights;

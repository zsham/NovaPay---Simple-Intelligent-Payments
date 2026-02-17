
import React, { useState } from 'react';
import { CATEGORIES } from '../constants';
import { parsePaymentCommand } from '../services/geminiService';
import { AIParseResult, BankAccount } from '../types';

interface SendMoneyProps {
  linkedAccounts: BankAccount[];
  onSend: (tx: { type: 'income' | 'expense', amount: number, recipient: string, category: string, note: string, source: string }) => void;
}

const SendMoney: React.FC<SendMoneyProps> = ({ onSend, linkedAccounts }) => {
  const [manualMode, setManualMode] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState('');
  const [source, setSource] = useState('Internal Wallet');

  const handleAiSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setIsParsing(true);
    const result: AIParseResult = await parsePaymentCommand(aiInput);
    setIsParsing(false);

    if (result.amount && result.recipient) {
      onSend({
        type: 'expense',
        amount: result.amount,
        recipient: result.recipient,
        category: result.category || 'Other',
        note: result.note || aiInput,
        source: source
      });
    } else {
      alert("AI couldn't extract details. Please try again or use manual mode.");
      setManualMode(true);
      if (result.amount) setAmount(result.amount.toString());
      if (result.recipient) setRecipient(result.recipient);
    }
  };

  const handleManualSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !recipient) return;
    onSend({
      type: 'expense',
      amount: parseFloat(amount),
      recipient,
      category,
      note,
      source
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Send Money</h2>
          <p className="text-slate-500">Choose your funding source and specify payment details.</p>
        </div>

        <div className="mb-8">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Funding Source</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
             <button 
               onClick={() => setSource('Internal Wallet')}
               className={`p-4 border-2 rounded-2xl text-left transition-all ${source === 'Internal Wallet' ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-slate-200'}`}
             >
                <p className="text-xs font-bold text-slate-800">NovaPay Wallet</p>
                <p className="text-[10px] text-slate-400 uppercase">Default Source</p>
             </button>
             {linkedAccounts.map(acc => (
               <button 
                 key={acc.id}
                 onClick={() => setSource(acc.name)}
                 className={`p-4 border-2 rounded-2xl text-left transition-all ${source === acc.name ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-slate-200'}`}
               >
                  <p className="text-xs font-bold text-slate-800">{acc.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase">Linked Bank (•••• {acc.lastFour})</p>
               </button>
             ))}
          </div>
        </div>

        {!manualMode ? (
          <form onSubmit={handleAiSend} className="space-y-6">
            <div className="relative group">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Smart Command (AI Powered)
              </label>
              <textarea
                placeholder='e.g., "Send $45 to Julia for dinner last night"'
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:ring-0 transition-all resize-none min-h-[120px] text-lg"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
              />
              <div className="absolute right-4 bottom-4 flex space-x-2">
                 {isParsing && (
                    <div className="flex items-center space-x-2 text-emerald-600 bg-white px-3 py-1.5 rounded-full shadow-sm">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      <span className="text-xs font-bold">Analyzing...</span>
                    </div>
                 )}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                type="submit"
                disabled={isParsing || !aiInput.trim()}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-100"
              >
                Send from {source === 'Internal Wallet' ? 'Wallet' : 'Bank'}
              </button>
              <button 
                type="button"
                onClick={() => setManualMode(true)}
                className="px-6 py-4 text-slate-600 font-semibold hover:bg-slate-50 rounded-2xl transition-all"
              >
                Manual Entry
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleManualSend} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Recipient</label>
                <input 
                  type="text" 
                  placeholder="Who are you paying?"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-100 transition-all outline-none"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-100 transition-all outline-none"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Category</label>
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-100 transition-all outline-none"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Note (Optional)</label>
              <input 
                type="text" 
                placeholder="What's this for?"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-100 transition-all outline-none"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl transition-all"
              >
                Pay with {source === 'Internal Wallet' ? 'Wallet' : 'Bank'}
              </button>
              <button 
                type="button"
                onClick={() => setManualMode(false)}
                className="px-6 py-4 text-slate-600 font-semibold hover:bg-slate-50 rounded-2xl transition-all"
              >
                Back to AI
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="mt-8 bg-amber-50 rounded-3xl p-6 border border-amber-100 flex items-start space-x-4">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <div>
          <h4 className="font-bold text-amber-900">Security Note</h4>
          <p className="text-sm text-amber-700">All transactions are encrypted. Funds will be deducted from your selected <strong>{source}</strong>.</p>
        </div>
      </div>
    </div>
  );
};

export default SendMoney;

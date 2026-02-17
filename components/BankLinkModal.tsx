
import React, { useState } from 'react';
import { BankAccount, Transaction } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface BankLinkModalProps {
  onClose: () => void;
  onSuccess: (bank: BankAccount, initialTxs: Transaction[]) => void;
}

const INSTITUTIONS = [
  { name: 'Chase', color: 'bg-blue-700', icon: 'C' },
  { name: 'Bank of America', color: 'bg-red-600', icon: 'B' },
  { name: 'Wells Fargo', color: 'bg-yellow-600', icon: 'W' },
  { name: 'Citibank', color: 'bg-blue-500', icon: 'Ci' },
  { name: 'Capital One', color: 'bg-slate-800', icon: 'CO' },
  { name: 'Goldman Sachs', color: 'bg-slate-700', icon: 'GS' },
];

const BankLinkModal: React.FC<BankLinkModalProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [selectedBank, setSelectedBank] = useState<typeof INSTITUTIONS[0] | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');

  const handleBankSelect = (bank: typeof INSTITUTIONS[0]) => {
    setSelectedBank(bank);
    setStep(2);
  };

  const simulateSync = async () => {
    if (!selectedBank) return;
    setStep(3);
    setLoading(true);
    setSyncStatus('Establishing secure connection...');
    
    await new Promise(r => setTimeout(r, 1500));
    setSyncStatus('Fetching account balances...');
    
    // Use AI to generate a "realistic" starting point for this bank account
    // Create a new GoogleGenAI instance right before making an API call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a starting financial state for a newly linked ${selectedBank.name} checking account.`,
        config: {
          systemInstruction: "Generate exactly one JSON object with 'balance' (number between 1000 and 15000) and 'recentTransactions' (array of 3 items with 'amount', 'recipient', 'category', 'note'). Use realistic merchant names for the bank. Dates should be in ISO format within the last 7 days.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              balance: { type: Type.NUMBER },
              recentTransactions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    amount: { type: Type.NUMBER },
                    recipient: { type: Type.STRING },
                    category: { type: Type.STRING },
                    note: { type: Type.STRING },
                    date: { type: Type.STRING }
                  },
                  required: ["amount", "recipient", "date"]
                }
              }
            },
            required: ["balance", "recentTransactions"]
          }
        }
      });

      const data = JSON.parse(response.text.trim());
      
      const newBank: BankAccount = {
        id: Math.random().toString(36).substr(2, 9),
        institution: selectedBank.name,
        name: `${selectedBank.name} Checking`,
        lastFour: Math.floor(1000 + Math.random() * 9000).toString(),
        balance: data.balance,
        type: 'checking',
        status: 'connected'
      };

      const initialTxs: Transaction[] = data.recentTransactions.map((t: any) => ({
        ...t,
        id: Math.random().toString(36).substr(2, 9),
        type: t.amount > 0 ? 'income' : 'expense',
        amount: Math.abs(t.amount),
        source: newBank.name
      }));

      setSyncStatus('Sync complete!');
      await new Promise(r => setTimeout(r, 800));
      onSuccess(newBank, initialTxs);
    } catch (err) {
      console.error(err);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-800">Connect Real Bank</h3>
            <p className="text-xs text-slate-500">Securely link your accounts via NovaPay Bridge</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {INSTITUTIONS.map(inst => (
                  <button
                    key={inst.name}
                    onClick={() => handleBankSelect(inst)}
                    className="p-6 border-2 border-slate-100 rounded-2xl flex flex-col items-center hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
                  >
                    <div className={`w-12 h-12 ${inst.color} rounded-xl mb-3 flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform`}>
                      {inst.icon}
                    </div>
                    <span className="text-sm font-bold text-slate-700">{inst.name}</span>
                  </button>
                ))}
              </div>
              <p className="text-center text-xs text-slate-400">
                Don't see your bank? Use the search bar to find 11,000+ supported institutions.
              </p>
            </div>
          )}

          {step === 2 && selectedBank && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl">
                <div className={`w-10 h-10 ${selectedBank.color} rounded-lg flex items-center justify-center text-white font-bold`}>{selectedBank.icon}</div>
                <div>
                  <h4 className="font-bold text-slate-800">{selectedBank.name}</h4>
                  <p className="text-xs text-slate-500">Secure Authentication Required</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Username</label>
                  <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-100" placeholder="Bank username" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Password</label>
                  <input type="password" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-100" placeholder="••••••••" />
                </div>
              </div>

              <button
                onClick={simulateSync}
                className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-colors"
              >
                Authenticate & Connect
              </button>
              
              <button onClick={() => setStep(1)} className="w-full text-slate-400 text-sm font-semibold hover:text-slate-600">
                Cancel
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in fade-in duration-500">
              <div className="w-20 h-20 mb-8 relative">
                <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Syncing with {selectedBank?.name}</h3>
              <p className="text-slate-500">{syncStatus}</p>
              
              <div className="mt-8 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 animate-pulse w-3/4"></div>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-center space-x-2">
          <svg className="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AES-256 Bit Encryption</span>
        </div>
      </div>
    </div>
  );
};

export default BankLinkModal;

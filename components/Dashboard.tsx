
import React, { useState } from 'react';
import { WalletState, Transaction, BankAccount } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { format } from 'date-fns';
import BankLinkModal from './BankLinkModal';

interface DashboardProps {
  wallet: WalletState;
  onNavigateToRecent: () => void;
  onAddBank: (bank: BankAccount, txs: Transaction[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ wallet, onNavigateToRecent, onAddBank }) => {
  const [showLinkModal, setShowLinkModal] = useState(false);

  // Process data for the chart (last 7 days)
  const chartData = wallet.transactions
    .slice(0, 7)
    .reverse()
    .map(t => ({
      name: format(new Date(t.date), 'MMM dd'),
      amount: t.type === 'expense' ? t.amount : 0
    }));

  const expenseByCategory = wallet.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any, t) => {
      const existing = acc.find((i: any) => i.name === t.category);
      if (existing) existing.value += t.amount;
      else acc.push({ name: t.category, value: t.amount });
      return acc;
    }, []);

  const COLORS = ['#10b981', '#059669', '#34d399', '#047857', '#6ee7b7', '#065f46'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-xl shadow-emerald-100 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-emerald-100 text-sm font-medium mb-1">Internal Wallet</p>
            <h2 className="text-3xl font-bold mb-6">
              ${wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
            <div className="flex justify-between items-center text-xs font-semibold tracking-wider opacity-80">
              <p>**** **** **** 4291</p>
              <p>VISA DEBIT</p>
            </div>
          </div>
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500 rounded-full opacity-20 blur-3xl"></div>
        </div>

        {/* Bank Accounts Managed Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <p className="text-slate-500 text-sm font-medium">Linked Accounts</p>
              <button 
                onClick={() => setShowLinkModal(true)}
                className="text-emerald-600 p-1 hover:bg-emerald-50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </button>
            </div>
            
            {wallet.linkedAccounts && wallet.linkedAccounts.length > 0 ? (
              <div className="space-y-3 mt-4">
                {wallet.linkedAccounts.map(acc => (
                  <div key={acc.id} className="flex items-center justify-between group">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 transition-colors">
                        {acc.institution.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 leading-none">{acc.name}</p>
                        <p className="text-[10px] text-slate-400">•••• {acc.lastFour}</p>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-700">${acc.balance.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center justify-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">No Banks Linked</p>
                <button 
                  onClick={() => setShowLinkModal(true)}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Link real account
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Expenses Summary Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium mb-1">Expenses this month</p>
          <div className="flex items-center space-x-2 mb-4">
            <h2 className="text-2xl font-bold text-slate-800">$1,840.20</h2>
            <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-bold rounded-full">-3%</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-red-400 w-[45%]"></div>
          </div>
          <p className="text-xs text-slate-400 mt-3">Staying within budget targets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Spending Trends</h3>
            <select className="text-xs font-semibold bg-slate-50 border-none rounded-lg focus:ring-0">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Expense Breakdown</h3>
          <div className="flex flex-col md:flex-row items-center">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenseByCategory.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 w-full grid grid-cols-2 gap-4 mt-6 md:mt-0 md:ml-6">
              {expenseByCategory.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-600">{item.name}</span>
                    <span className="text-xs text-slate-400">${item.value.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Mini List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-800">Recent Activity</h3>
          <button 
            onClick={onNavigateToRecent}
            className="text-emerald-600 text-sm font-semibold hover:underline"
          >
            View All
          </button>
        </div>
        <div className="space-y-4">
          {wallet.transactions.slice(0, 4).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  tx.type === 'expense' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'
                }`}>
                  {tx.type === 'expense' ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 17l-4 4m0 0l-4-4m4 4V3" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7l4-4m0 0l4 4m-4-4v18" /></svg>
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{tx.recipient}</p>
                  <p className="text-xs text-slate-500">{tx.category} • {format(new Date(tx.date), 'MMM dd')}</p>
                </div>
              </div>
              <p className={`text-sm font-bold ${tx.type === 'expense' ? 'text-slate-800' : 'text-emerald-600'}`}>
                {tx.type === 'expense' ? '-' : '+'}${tx.amount.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {showLinkModal && (
        <BankLinkModal 
          onClose={() => setShowLinkModal(false)}
          onSuccess={(bank, txs) => {
            onAddBank(bank, txs);
            setShowLinkModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

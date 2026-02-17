
import React from 'react';
import { AppTab, WalletState } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  wallet: WalletState;
}

const Header: React.FC<HeaderProps> = ({ activeTab, wallet }) => {
  const getTitle = () => {
    switch(activeTab) {
      case AppTab.DASHBOARD: return 'Overview';
      case AppTab.TRANSACTIONS: return 'History';
      case AppTab.SEND: return 'Send Funds';
      case AppTab.INSIGHTS: return 'Smart Analysis';
      default: return 'NovaPay';
    }
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-lg shadow-black/5">
      <h1 className="text-lg font-bold text-white md:text-xl">{getTitle()}</h1>
      
      <div className="flex items-center space-x-4">
        <div className="hidden sm:block text-right">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">Available Balance</p>
          <p className="text-sm font-bold text-emerald-400">
            ${wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        
        <div className="h-8 w-px bg-slate-800 mx-2 hidden sm:block"></div>
        
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 overflow-hidden ring-2 ring-slate-800">
             <img src="https://picsum.photos/32/32" alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <span className="hidden md:block text-sm font-semibold text-slate-200">{wallet.owner}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;

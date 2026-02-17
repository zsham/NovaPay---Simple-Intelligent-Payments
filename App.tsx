
import React, { useState, useEffect } from 'react';
import { WalletState, AppTab, Transaction, User, BankAccount } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import SendMoney from './components/SendMoney';
import FinancialInsights from './components/FinancialInsights';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);

  // Load session from local storage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('novapay_session');
    if (savedSession) {
      setCurrentUser(JSON.parse(savedSession));
    }
  }, []);

  // Update localStorage when user data changes
  useEffect(() => {
    if (currentUser) {
      const usersJson = localStorage.getItem('novapay_users');
      const users: Record<string, User> = usersJson ? JSON.parse(usersJson) : {};
      users[currentUser.email] = currentUser;
      localStorage.setItem('novapay_users', JSON.stringify(users));
      localStorage.setItem('novapay_session', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const handleLogout = () => {
    localStorage.removeItem('novapay_session');
    setCurrentUser(null);
  };

  const addTransaction = (newTx: Omit<Transaction, 'id' | 'date'>) => {
    if (!currentUser) return;

    const tx: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString()
    };
    
    setCurrentUser(prev => {
      if (!prev) return null;
      
      // If payment is from a linked bank, update that bank's balance too
      const updatedBanks = prev.wallet.linkedAccounts.map(bank => {
        if (bank.name === tx.source) {
          return { ...bank, balance: tx.type === 'expense' ? bank.balance - tx.amount : bank.balance + tx.amount };
        }
        return bank;
      });

      return {
        ...prev,
        wallet: {
          ...prev.wallet,
          linkedAccounts: updatedBanks,
          balance: !tx.source || tx.source === 'Internal Wallet' 
            ? (tx.type === 'expense' ? prev.wallet.balance - tx.amount : prev.wallet.balance + tx.amount)
            : prev.wallet.balance,
          transactions: [tx, ...prev.wallet.transactions]
        }
      };
    });
  };

  const handleAddBank = (bank: BankAccount, initialTxs: Transaction[]) => {
    if (!currentUser) return;
    
    setCurrentUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        wallet: {
          ...prev.wallet,
          linkedAccounts: [...prev.wallet.linkedAccounts, bank],
          transactions: [...initialTxs, ...prev.wallet.transactions]
        }
      };
    });
  };

  if (!currentUser) {
    return <Auth onLogin={(user) => {
      // Ensure existing users have linkedAccounts array
      if (!user.wallet.linkedAccounts) user.wallet.linkedAccounts = [];
      setCurrentUser(user);
    }} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD:
        return <Dashboard 
          wallet={currentUser.wallet} 
          onNavigateToRecent={() => setActiveTab(AppTab.TRANSACTIONS)} 
          onAddBank={handleAddBank}
        />;
      case AppTab.TRANSACTIONS:
        return <TransactionList transactions={currentUser.wallet.transactions} />;
      case AppTab.SEND:
        return <SendMoney 
          linkedAccounts={currentUser.wallet.linkedAccounts}
          onSend={(tx) => {
            addTransaction(tx);
            setActiveTab(AppTab.DASHBOARD);
          }} 
        />;
      case AppTab.INSIGHTS:
        return <FinancialInsights wallet={currentUser.wallet} />;
      default:
        return <Dashboard 
          wallet={currentUser.wallet} 
          onNavigateToRecent={() => setActiveTab(AppTab.TRANSACTIONS)} 
          onAddBank={handleAddBank}
        />;
    }
  };

  return (
    <div className="flex h-screen bg-emerald-50/50 text-slate-900 overflow-hidden">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header activeTab={activeTab} wallet={currentUser.wallet} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;


export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  recipient: string;
  category: string;
  date: string;
  note: string;
  source?: string; // e.g., 'Internal Wallet', 'Chase Checking'
}

export interface BankAccount {
  id: string;
  institution: string;
  name: string;
  lastFour: string;
  balance: number;
  type: 'checking' | 'savings';
  status: 'connected' | 'error' | 'syncing';
}

export interface User {
  email: string;
  name: string;
  password?: string;
  wallet: WalletState;
}

export interface WalletState {
  balance: number;
  transactions: Transaction[];
  owner: string;
  linkedAccounts: BankAccount[];
}

export interface AIParseResult {
  amount?: number;
  recipient?: string;
  category?: string;
  note?: string;
  error?: string;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  TRANSACTIONS = 'transactions',
  SEND = 'send',
  INSIGHTS = 'insights',
  ACCOUNTS = 'accounts'
}

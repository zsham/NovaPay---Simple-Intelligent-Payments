
import { Transaction } from './types';

export const INITIAL_BALANCE = 5420.50;

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    type: 'expense',
    amount: 12.50,
    recipient: 'Starbucks',
    category: 'Food & Drink',
    date: new Date(Date.now() - 3600000).toISOString(),
    note: 'Morning coffee'
  },
  {
    id: '2',
    type: 'income',
    amount: 2500.00,
    recipient: 'TechCorp Inc',
    category: 'Salary',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    note: 'Monthly payroll'
  },
  {
    id: '3',
    type: 'expense',
    amount: 45.00,
    recipient: 'Uber',
    category: 'Transport',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    note: 'Trip to airport'
  },
  {
    id: '4',
    type: 'expense',
    amount: 120.00,
    recipient: 'Amazon',
    category: 'Shopping',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    note: 'Desk lamp'
  },
  {
    id: '5',
    type: 'expense',
    amount: 15.99,
    recipient: 'Netflix',
    category: 'Subscription',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    note: 'Monthly sub'
  }
];

export const CATEGORIES = [
  'Food & Drink',
  'Transport',
  'Shopping',
  'Salary',
  'Bills',
  'Entertainment',
  'Other'
];

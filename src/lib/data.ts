// Tipos e dados iniciais do Mindly Finanças

export type TxType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  category: string;
  account: string;
  description: string;
  date: string;
}

export interface Account {
  id: string;
  name: string;
  color: string;
  balance: number;
  type: 'checking' | 'savings' | 'wallet' | 'investment' | 'credit';
  includeInTotal: boolean;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
}

export interface Goal {
  id: string;
  name: string;
  icon: string;
  target: number;
  current: number;
  deadline: string;
}

export interface Investment {
  id: string;
  name: string;
  type: string;
  amount: number;
  rate: number;
  date: string;
}

export const EXPENSE_CATEGORIES = [
  'Alimentação','Transporte','Moradia','Saúde','Educação','Lazer','Compras','Assinaturas','Outros',
];

export const INCOME_CATEGORIES = [
  'Salário','Freelance','Investimentos','Outras',
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'income', amount: 6500, category: 'Salário', account: 'Conta Principal', description: 'Salário de Maio', date: '2026-05-01' },
  { id: '2', type: 'expense', amount: 850, category: 'Moradia', account: 'Conta Principal', description: 'Aluguel', date: '2026-05-05' },
  { id: '3', type: 'expense', amount: 320, category: 'Alimentação', account: 'Cartão Nubank', description: 'Supermercado', date: '2026-05-08' },
  { id: '4', type: 'expense', amount: 55.90, category: 'Assinaturas', account: 'Cartão Nubank', description: 'Netflix + Spotify', date: '2026-05-10' },
  { id: '5', type: 'expense', amount: 180, category: 'Transporte', account: 'Conta Principal', description: 'Uber / Combustível', date: '2026-05-12' },
  { id: '6', type: 'income', amount: 800, category: 'Freelance', account: 'Conta Principal', description: 'Projeto web', date: '2026-05-13' },
  { id: '7', type: 'expense', amount: 95, category: 'Lazer', account: 'Cartão Nubank', description: 'Cinema + Jantar', date: '2026-05-13' },
];

export const INITIAL_ACCOUNTS: Account[] = [
  { id: '1', name: 'Conta Principal', type: 'checking', balance: 4200, color: '#2563eb', includeInTotal: true },
  { id: '2', name: 'Cartão Nubank', type: 'credit', balance: -470.90, color: '#8b5cf6', includeInTotal: true },
  { id: '3', name: 'Poupança', type: 'savings', balance: 8500, color: '#10b981', includeInTotal: true },
  { id: '4', name: 'Carteira', type: 'wallet', balance: 240, color: '#f59e0b', includeInTotal: true },
];

export const INITIAL_BUDGETS: Budget[] = [
  { id: '1', category: 'Alimentação', limit: 500, spent: 320 },
  { id: '2', category: 'Transporte', limit: 250, spent: 180 },
  { id: '3', category: 'Lazer', limit: 150, spent: 95 },
  { id: '4', category: 'Assinaturas', limit: 100, spent: 55.90 },
  { id: '5', category: 'Moradia', limit: 900, spent: 850 },
];

export const INITIAL_GOALS: Goal[] = [
  { id: '1', name: 'Viagem para Europa', icon: 'plane', target: 15000, current: 4800, deadline: '2026-12-31' },
  { id: '2', name: 'Fundo de Emergência', icon: 'shield', target: 20000, current: 8500, deadline: '2027-06-01' },
  { id: '3', name: 'Notebook Novo', icon: 'laptop', target: 6000, current: 2100, deadline: '2026-09-01' },
];

export const INITIAL_INVESTMENTS: Investment[] = [
  { id: '1', name: 'Tesouro Selic 2026', type: 'Tesouro Direto', amount: 5000, rate: 10.75, date: '2025-01-15' },
  { id: '2', name: 'CDB Nubank 100% CDI', type: 'CDB', amount: 3000, rate: 10.50, date: '2025-03-01' },
  { id: '3', name: 'MXRF11', type: 'Fundo Imobiliário', amount: 1800, rate: 12.3, date: '2025-06-10' },
];

export function fmt(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function fmtDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

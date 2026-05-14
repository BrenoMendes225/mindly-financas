'use client';
import { useState, useEffect } from 'react';
import {
  INITIAL_TRANSACTIONS, INITIAL_ACCOUNTS, INITIAL_BUDGETS, INITIAL_GOALS, INITIAL_INVESTMENTS,
  Transaction, Account, Budget, Goal, Investment, fmt,
} from '@/lib/data';
import Dashboard from '@/components/Dashboard';
import Transactions from '@/components/Transactions';
import { Budgets, Goals, Investments } from '@/components/Screens';
import Mais from '@/components/Mais';
import { TransactionModal, GoalModal, ContributeModal, InvestmentModal, BudgetModal } from '@/components/Modals';
import {
  IconHome, IconCreditCard, IconPieChart, IconTarget, IconSettings, IconPlus, IconBell,
  IconBarChart, IconDollarSign, IconArrowUp, IconArrowDown, IconCheck, IconX,
} from '@/components/Icons';

type Tab = 'inicio' | 'transacoes' | 'orcamentos' | 'metas' | 'mais';

const NAV: { id: Tab; Icon: React.FC<any>; label: string }[] = [
  { id: 'inicio', Icon: IconHome, label: 'Início' },
  { id: 'transacoes', Icon: IconCreditCard, label: 'Transações' },
  { id: 'orcamentos', Icon: IconPieChart, label: 'Orçamentos' },
  { id: 'metas', Icon: IconTarget, label: 'Metas' },
  { id: 'mais', Icon: IconSettings, label: 'Mais' },
];

// ===== TELA DE LOGIN =====
function LoginScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'login' | 'welcome'>('login');

  const handleContinue = () => {
    if (!email) return alert('Por favor, informe seu e-mail.');
    const displayName = name || email.split('@')[0];
    setName(displayName);
    setStep('welcome');
  };

  if (step === 'welcome') return (
    <div style={{
      width: '100%', height: '100dvh', background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#8b5cf6)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: 32, textAlign: 'center', color: 'white',
    }}>
      <div style={{ width: 80, height: 80, borderRadius: 26, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, backdropFilter: 'blur(10px)' }}>
        <IconCheck size={40} color="white" strokeWidth={2.5} />
      </div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>Bem-vindo!</h1>
      <p style={{ opacity: 0.85, marginBottom: 40, fontSize: '1rem', lineHeight: 1.6 }}>Olá, <strong>{name}</strong>! Seu Mindly Finanças está pronto.</p>
      <button
        onClick={() => onLogin(name)}
        style={{ background: 'white', color: '#2563eb', border: 'none', padding: '16px 48px', borderRadius: 16, fontSize: '1rem', fontWeight: 800, cursor: 'pointer', width: '100%', maxWidth: 320 }}>
        Começar
      </button>
    </div>
  );

  return (
    <div style={{
      width: '100%', height: '100dvh', background: 'var(--bg)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Header visual */}
      <div style={{ background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#7c3aed)', padding: '60px 32px 80px', flexShrink: 0 }}>
        <div style={{ width: 60, height: 60, borderRadius: 18, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, backdropFilter: 'blur(10px)' }}>
          <IconBarChart size={28} color="white" strokeWidth={1.5} />
        </div>
        <h1 style={{ color: 'white', fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>Mindly Finanças</h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem', lineHeight: 1.5 }}>Controle financeiro pessoal inteligente e simples</p>
      </div>

      {/* Formulário sobreposto */}
      <div style={{
        background: 'var(--surface)', flex: 1, borderRadius: '28px 28px 0 0',
        marginTop: -28, padding: '32px 24px', overflowY: 'auto',
      }}>
        <h2 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 6, color: 'var(--text)' }}>Entrar na conta</h2>
        <p style={{ color: 'var(--text2)', fontSize: '0.85rem', marginBottom: 28 }}>Acesse seus dados financeiros com segurança</p>

        <div className="form-group">
          <label className="form-label">Nome (opcional)</label>
          <input className="form-input" placeholder="Como quer ser chamado?" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">E-mail</label>
          <input className="form-input" type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleContinue()} />
        </div>

        <button className="btn btn-primary" onClick={handleContinue} style={{ marginTop: 8, gap: 8, borderRadius: 14, padding: 16 }}>
          <IconArrowDown size={18} style={{ transform: 'rotate(-90deg)' }} />
          Entrar no Mindly Finanças
        </button>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text3)', fontWeight: 600 }}>RECURSOS</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          {[
            { Icon: IconDollarSign, text: 'Controle receitas e despesas diárias' },
            { Icon: IconPieChart, text: 'Orçamentos com alertas automáticos' },
            { Icon: IconTarget, text: 'Metas com plano de economia' },
          ].map(({ Icon, text }, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, textAlign: 'left' }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color="var(--primary)" />
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text2)', lineHeight: 1.4 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [tab, setTab] = useState<Tab>('inicio');
  const [darkMode, setDarkMode] = useState(false);
  const [hideValues, setHideValues] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [investments, setInvestments] = useState<Investment[]>(INITIAL_INVESTMENTS);

  const [showTxModal, setShowTxModal] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [contributeGoal, setContributeGoal] = useState<Goal | null>(null);
  const [showInvModal, setShowInvModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Sincroniza orçamentos com transações reais
  useEffect(() => {
    setBudgets(prev => prev.map(b => ({
      ...b,
      spent: transactions.filter(t => t.type === 'expense' && t.category === b.category).reduce((s, t) => s + t.amount, 0),
    })));
  }, [transactions]);

  const handleLogin = (name: string) => {
    setUserName(name || 'Usuário');
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName('');
    setTab('inicio');
  };

  const handleSaveTx = (data: Omit<Transaction, 'id'>) => {
    if (editTx) {
      setTransactions(prev => prev.map(t => t.id === editTx.id ? { ...data, id: t.id } : t));
    } else {
      setTransactions(prev => [{ ...data, id: Date.now().toString() }, ...prev]);
    }
    setShowTxModal(false);
    setEditTx(null);
  };

  const handleDeleteTx = (id: string) => setTransactions(prev => prev.filter(t => t.id !== id));

  const handleSaveGoal = (data: any) => {
    setGoals(prev => [...prev, { ...data, id: Date.now().toString() }]);
    setShowGoalModal(false);
  };

  const handleContribute = (amount: number) => {
    if (!contributeGoal) return;
    setGoals(prev => prev.map(g => g.id === contributeGoal.id ? { ...g, current: g.current + amount } : g));
    setContributeGoal(null);
  };

  const handleSaveInvestment = (data: any) => {
    setInvestments(prev => [...prev, { ...data, id: Date.now().toString() }]);
    setShowInvModal(false);
  };

  const handleSaveBudget = (data: any) => {
    setBudgets(prev => [...prev, { ...data, id: Date.now().toString() }]);
    setShowBudgetModal(false);
  };

  // RESET TOTAL DE DADOS
  const handleReset = () => {
    setTransactions([]);
    setBudgets(INITIAL_BUDGETS.map(b => ({ ...b, spent: 0 })));
    setAccounts(INITIAL_ACCOUNTS.map(a => ({ ...a, balance: 0 })));
    setGoals([]);
    setInvestments([]);
    setTab('inicio');
    // Breve feedback visual
    setTimeout(() => {
      setTab('inicio');
    }, 100);
  };

  if (!isLoggedIn) {
    return (
      <div className="app">
        <LoginScreen onLogin={handleLogin} />
      </div>
    );
  }

  const headers: Record<Tab, { title: string; subtitle: string }> = {
    inicio: { title: 'Mindly Finanças', subtitle: new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) },
    transacoes: { title: 'Transações', subtitle: `${transactions.length} registros` },
    orcamentos: { title: 'Orçamentos', subtitle: 'Controle mensal' },
    metas: { title: 'Metas', subtitle: `${goals.length} meta${goals.length !== 1 ? 's' : ''} ativa${goals.length !== 1 ? 's' : ''}` },
    mais: { title: 'Configurações', subtitle: userName },
  };

  return (
    <div className="app">
      {/* Header */}
      <div className="app-header">
        <div className="header-row">
          <div>
            <div className="header-title">{headers[tab].title}</div>
            <div className="header-subtitle">{headers[tab].subtitle}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer', display: 'flex' }}
              onClick={() => alert('Notificações em breve!')}
            >
              <IconBell size={20} color="var(--text2)" />
            </button>
            <div className="avatar">
              <span style={{ fontSize: '0.9rem', fontWeight: 800 }}>
                {userName.charAt(0).toUpperCase() || 'F'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="page-content">
        {tab === 'inicio' && (
          <Dashboard transactions={transactions} accounts={accounts} budgets={budgets} goals={goals} hideValues={hideValues} onSeeAll={(t) => setTab(t as Tab)} />
        )}
        {tab === 'transacoes' && (
          <Transactions transactions={transactions} accounts={accounts} onEdit={(tx) => { setEditTx(tx); setShowTxModal(true); }} onDelete={handleDeleteTx} hideValues={hideValues} />
        )}
        {tab === 'orcamentos' && (
          <Budgets budgets={budgets} onAdd={() => setShowBudgetModal(true)} hideValues={hideValues} />
        )}
        {tab === 'metas' && (
          <Goals goals={goals} onAdd={() => setShowGoalModal(true)} onContribute={(g) => setContributeGoal(g)} hideValues={hideValues} />
        )}
        {tab === 'mais' && (
          <Mais
            darkMode={darkMode}
            hideValues={hideValues}
            onToggleDark={() => setDarkMode(d => !d)}
            onToggleHide={() => setHideValues(v => !v)}
            accounts={accounts}
            investments={investments}
            onReset={handleReset}
            onLogout={handleLogout}
            userName={userName}
          />
        )}
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => { setEditTx(null); setShowTxModal(true); }} aria-label="Nova transação">
        <IconPlus size={26} color="white" strokeWidth={2.5} />
      </button>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        {NAV.map(({ id, Icon, label }) => (
          <button key={id} className={`nav-item ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <Icon size={22} strokeWidth={tab === id ? 2.25 : 1.75} />
            <span className="nav-label">{label}</span>
          </button>
        ))}
      </nav>

      {/* Modais */}
      {showTxModal && (
        <TransactionModal accounts={accounts} onSave={handleSaveTx} onClose={() => { setShowTxModal(false); setEditTx(null); }} editData={editTx} />
      )}
      {showGoalModal && <GoalModal onSave={handleSaveGoal} onClose={() => setShowGoalModal(false)} />}
      {contributeGoal && <ContributeModal goalName={contributeGoal.name} onSave={handleContribute} onClose={() => setContributeGoal(null)} />}
      {showInvModal && <InvestmentModal onSave={handleSaveInvestment} onClose={() => setShowInvModal(false)} />}
      {showBudgetModal && <BudgetModal onSave={handleSaveBudget} onClose={() => setShowBudgetModal(false)} />}
    </div>
  );
}

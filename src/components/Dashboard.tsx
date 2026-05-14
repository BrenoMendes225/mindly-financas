'use client';
import { Transaction, Account, Budget, Goal, fmt, fmtDate } from '@/lib/data';
import {
  IconArrowUp, IconArrowDown, IconTrendingUp, IconTrendingDown,
  IconWallet, IconBarChart, IconInfo, EXPENSE_CAT_ICONS,
} from '@/components/Icons';

interface Props {
  transactions: Transaction[];
  accounts: Account[];
  budgets: Budget[];
  goals: Goal[];
  hideValues: boolean;
  onSeeAll: (tab: string) => void;
}

const ACCOUNT_TYPE_ICONS: Record<string, string> = {
  checking: '#2563eb', savings: '#10b981', credit: '#8b5cf6', wallet: '#f59e0b', investment: '#ec4899',
};

export default function Dashboard({ transactions, accounts, budgets, goals, hideValues, onSeeAll }: Props) {
  const totalBalance = accounts.filter(a => a.includeInTotal).reduce((s, a) => s + a.balance, 0);
  const monthIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const monthBalance = monthIncome - monthExpense;
  const v = (val: number) => hideValues ? '•••••' : fmt(val);

  // Categorias top
  const catMap: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const topCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const catColors = ['#ef4444', '#f59e0b', '#8b5cf6', '#2563eb'];

  // Mini barchart data (simulado para 6 meses)
  const chartData = [
    { m: 'Dez', exp: 2800, inc: 6200 },
    { m: 'Jan', exp: 3100, inc: 6500 },
    { m: 'Fev', exp: 2600, inc: 6500 },
    { m: 'Mar', exp: 3400, inc: 7200 },
    { m: 'Abr', exp: 2900, inc: 6800 },
    { m: 'Mai', exp: monthExpense, inc: monthIncome },
  ];
  const maxVal = Math.max(...chartData.flatMap(d => [d.exp, d.inc]));

  return (
    <div className="animate-in">
      {/* Balance Card */}
      <div className="balance-card" style={{ marginTop: 16 }}>
        <div className="balance-label">Patrimônio Total</div>
        <div className="balance-amount">{v(totalBalance)}</div>
        <div className="balance-row">
          <div className="balance-mini">
            <div className="balance-mini-label">Entradas</div>
            <div className="balance-mini-value">{v(monthIncome)}</div>
          </div>
          <div className="balance-mini">
            <div className="balance-mini-label">Saídas</div>
            <div className="balance-mini-value">{v(monthExpense)}</div>
          </div>
          <div className="balance-mini">
            <div className="balance-mini-label">Saldo Mês</div>
            <div className="balance-mini-value" style={{ color: monthBalance >= 0 ? '#86efac' : '#fca5a5' }}>{v(monthBalance)}</div>
          </div>
        </div>
      </div>

      {/* Insight IA */}
      <div className="alert alert-info" style={{ marginBottom: 16 }}>
        <IconInfo size={18} color="var(--primary)" />
        <span className="alert-text">
          {monthBalance > 0
            ? <>Você está <strong>economizando {fmt(monthBalance)}</strong> este mês. Continue assim!</>
            : <>Suas despesas superaram as receitas em <strong>{fmt(Math.abs(monthBalance))}</strong>.</>}
        </span>
      </div>

      {/* Contas */}
      <div className="section-header">
        <span className="section-title">Minhas Contas</span>
        <button className="see-all" onClick={() => onSeeAll('mais')}>Ver todas</button>
      </div>
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8, marginBottom: 16, scrollbarWidth: 'none' }}>
        {accounts.map(acc => (
          <div key={acc.id} className="card card-sm" style={{ minWidth: 136, flexShrink: 0, borderTop: `3px solid ${acc.color}` }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{acc.type === 'credit' ? 'Cartão' : acc.type === 'savings' ? 'Poupança' : acc.type === 'wallet' ? 'Carteira' : 'Conta'}</div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 6, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acc.name}</div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: acc.balance < 0 ? 'var(--red)' : acc.color }}>{v(acc.balance)}</div>
          </div>
        ))}
      </div>

      {/* Evolução 6 meses */}
      <div className="section-header">
        <span className="section-title">Evolução 6 Meses</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--green)', display: 'inline-block' }} />Receitas</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--red)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--red)', display: 'inline-block' }} />Despesas</span>
        </div>
      </div>
      <div className="card" style={{ padding: '16px 12px 10px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
          {chartData.map((d, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <div style={{ width: '100%', display: 'flex', alignItems: 'flex-end', gap: 1, height: 64 }}>
                <div style={{ flex: 1, background: 'var(--green)', borderRadius: '3px 3px 0 0', height: `${(d.inc / maxVal) * 100}%`, opacity: i === chartData.length - 1 ? 1 : 0.6 }} />
                <div style={{ flex: 1, background: 'var(--red)', borderRadius: '3px 3px 0 0', height: `${(d.exp / maxVal) * 100}%`, opacity: i === chartData.length - 1 ? 1 : 0.6 }} />
              </div>
              <span style={{ fontSize: '0.58rem', color: 'var(--text2)', fontWeight: 600 }}>{d.m}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Gastos por categoria */}
      {topCats.length > 0 && (
        <>
          <div className="section-header"><span className="section-title">Por Categoria</span></div>
          <div className="card" style={{ marginBottom: 16 }}>
            {topCats.map(([cat, val], i) => {
              const pct = Math.round((val / monthExpense) * 100);
              const CatIcon = EXPENSE_CAT_ICONS[cat] || IconWallet;
              return (
                <div key={cat} style={{ marginBottom: i < topCats.length - 1 ? 14 : 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: catColors[i] + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CatIcon size={16} color={catColors[i]} />
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, flex: 1 }}>{cat}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{pct}% · {v(val)}</span>
                  </div>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar-fill" style={{ width: `${pct}%`, background: catColors[i] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Últimas transações */}
      <div className="section-header">
        <span className="section-title">Últimas Transações</span>
        <button className="see-all" onClick={() => onSeeAll('transacoes')}>Ver todas</button>
      </div>
      <div className="card" style={{ padding: '0 16px', marginBottom: 16 }}>
        <div className="tx-list">
          {transactions.slice(0, 5).map(tx => {
            const CatIcon = tx.type === 'expense' ? (EXPENSE_CAT_ICONS[tx.category] || IconWallet) : IconArrowUp;
            return (
              <div key={tx.id} className="tx-item">
                <div className="tx-icon" style={{ background: tx.type === 'income' ? 'var(--green-light)' : 'var(--red-light)' }}>
                  <CatIcon size={20} color={tx.type === 'income' ? 'var(--green)' : 'var(--red)'} />
                </div>
                <div className="tx-body">
                  <div className="tx-name">{tx.description}</div>
                  <div className="tx-meta">{fmtDate(tx.date)} · {tx.category}</div>
                </div>
                <div className={`tx-amount ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                  {tx.type === 'income' ? '+' : '−'}{v(tx.amount)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metas */}
      {goals.length > 0 && (
        <>
          <div className="section-header">
            <span className="section-title">Metas Ativas</span>
            <button className="see-all" onClick={() => onSeeAll('metas')}>Ver todas</button>
          </div>
          {goals.slice(0, 2).map(g => {
            const pct = Math.min(Math.round((g.current / g.target) * 100), 100);
            return (
              <div key={g.id} className="card card-sm" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconTrendingUp size={20} color="var(--primary)" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{g.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{v(g.current)} de {v(g.target)}</div>
                  </div>
                  <span className="badge badge-green">{pct}%</span>
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar-fill fill-primary" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

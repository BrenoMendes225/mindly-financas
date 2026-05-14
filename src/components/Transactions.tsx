'use client';
import { useState } from 'react';
import { Transaction, Account, fmt, fmtDate } from '@/lib/data';
import { IconSearch, IconFilter, IconTrash, IconEdit, IconArrowUp, IconArrowDown, EXPENSE_CAT_ICONS, IconWallet } from '@/components/Icons';

interface Props {
  transactions: Transaction[];
  accounts: Account[];
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  hideValues: boolean;
}

export default function Transactions({ transactions, accounts, onEdit, onDelete, hideValues }: Props) {
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const v = (val: number) => hideValues ? '•••' : fmt(val);

  const filtered = transactions
    .filter(t => filter === 'all' || t.type === filter)
    .filter(t => t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'date' ? b.date.localeCompare(a.date) : b.amount - a.amount);

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const groups: Record<string, Transaction[]> = {};
  filtered.forEach(t => {
    const key = fmtDate(t.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });

  return (
    <div className="animate-in">
      <div className="summary-grid" style={{ marginTop: 16 }}>
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'var(--green-light)' }}>
            <IconArrowUp size={18} color="var(--green)" />
          </div>
          <div className="summary-label">Entradas</div>
          <div className="summary-value text-green">{v(totalIncome)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'var(--red-light)' }}>
            <IconArrowDown size={18} color="var(--red)" />
          </div>
          <div className="summary-label">Saídas</div>
          <div className="summary-value text-red">{v(totalExpense)}</div>
        </div>
      </div>

      {/* Busca */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
          <IconSearch size={16} color="var(--text3)" />
        </div>
        <input className="form-input" placeholder="Buscar transações..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 40 }} />
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
        {(['all', 'income', 'expense'] as const).map(f => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'Todas' : f === 'income' ? 'Receitas' : 'Despesas'}
          </button>
        ))}
        <button className={`chip ${sortBy === 'amount' ? 'active' : ''}`} onClick={() => setSortBy(s => s === 'date' ? 'amount' : 'date')}>
          <IconFilter size={12} />
          {sortBy === 'date' ? 'Por data' : 'Por valor'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <IconWallet size={28} color="var(--text3)" />
          </div>
          <div className="empty-title">Nenhuma transação</div>
          <div className="empty-desc">Toque no botão + para adicionar sua primeira transação.</div>
        </div>
      ) : (
        Object.entries(groups).map(([date, txs]) => (
          <div key={date} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.8px' }}>{date}</div>
            <div className="card" style={{ padding: '0 16px' }}>
              <div className="tx-list">
                {txs.map(tx => {
                  const CatIcon = tx.type === 'expense' ? (EXPENSE_CAT_ICONS[tx.category] || IconWallet) : IconArrowUp;
                  return (
                    <div key={tx.id} className="tx-item">
                      <div className="tx-icon" style={{ background: tx.type === 'income' ? 'var(--green-light)' : 'var(--red-light)' }}>
                        <CatIcon size={20} color={tx.type === 'income' ? 'var(--green)' : 'var(--red)'} />
                      </div>
                      <div className="tx-body" onClick={() => onEdit(tx)} style={{ cursor: 'pointer' }}>
                        <div className="tx-name">{tx.description}</div>
                        <div className="tx-meta">{tx.category} · {tx.account}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <div className={`tx-amount ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                          {tx.type === 'income' ? '+' : '−'}{v(tx.amount)}
                        </div>
                        <button onClick={() => { if (confirm('Excluir esta transação?')) onDelete(tx.id); }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', padding: 0 }}>
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

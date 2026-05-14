'use client';
import { Budget, Goal, Investment, fmt } from '@/lib/data';
import {
  IconTrendingUp, IconShield, IconLaptop, IconPlane, IconMap,
  IconBarChart, IconAlertTriangle, IconCheck, IconPlus, EXPENSE_CAT_ICONS, IconWallet,
} from '@/components/Icons';

const GOAL_ICON_MAP: Record<string, React.FC<any>> = {
  plane: IconPlane, shield: IconShield, laptop: IconLaptop, map: IconMap,
  target: IconTrendingUp, default: IconTrendingUp,
};

// ===== ORÇAMENTOS =====
interface BudgetsProps { budgets: Budget[]; onAdd: () => void; onEdit?: (b: Budget) => void; hideValues: boolean; }
export function Budgets({ budgets, onAdd, hideValues }: BudgetsProps) {
  const v = (val: number) => hideValues ? '•••' : fmt(val);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const globalPct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;

  return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      {/* Resumo global */}
      <div className="card" style={{ background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', color: 'white', border: 'none', marginBottom: 20 }}>
        <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: 4 }}>Orçamento Mensal Total</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 14 }}>
          <div style={{ fontSize: '1.9rem', fontWeight: 800 }}>{v(totalSpent)}</div>
          <div style={{ opacity: 0.7 }}>de {v(totalLimit)}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99, width: `${Math.min(globalPct, 100)}%`, background: globalPct > 90 ? '#fca5a5' : globalPct > 70 ? '#fde68a' : '#86efac', transition: 'width 1s ease' }} />
        </div>
        <div style={{ marginTop: 8, fontSize: '0.78rem', opacity: 0.8 }}>{globalPct}% utilizado · Restam {v(totalLimit - totalSpent)}</div>
      </div>

      {budgets.map(b => {
        const pct = b.limit > 0 ? Math.min(Math.round((b.spent / b.limit) * 100), 100) : 0;
        const fillClass = pct > 90 ? 'fill-red' : pct > 70 ? 'fill-yellow' : 'fill-green';
        const CatIcon = EXPENSE_CAT_ICONS[b.category] || IconWallet;
        return (
          <div key={b.id} className="budget-card">
            <div className="budget-header">
              <div className="budget-name">
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CatIcon size={16} color="var(--text2)" />
                </div>
                {b.category}
              </div>
              {pct > 90
                ? <span className="badge badge-red"><IconAlertTriangle size={10} /> {pct}%</span>
                : pct > 70
                ? <span className="badge badge-yellow">{pct}%</span>
                : <span className="badge badge-green"><IconCheck size={10} /> {pct}%</span>}
            </div>
            <div className="budget-values">
              <div className="budget-spent" style={{ color: pct > 90 ? 'var(--red)' : pct > 70 ? 'var(--yellow)' : 'var(--green)' }}>{v(b.spent)}</div>
              <div className="budget-limit">limite {v(b.limit)}</div>
            </div>
            <div className="progress-bar-wrap">
              <div className={`progress-bar-fill ${fillClass}`} style={{ width: `${pct}%` }} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: 6 }}>Restante: {v(b.limit - b.spent)}</div>
          </div>
        );
      })}

      <button className="btn btn-primary" onClick={onAdd} style={{ marginTop: 8, gap: 8 }}>
        <IconPlus size={18} /> Novo Orçamento
      </button>
    </div>
  );
}

// ===== METAS =====
interface GoalsProps { goals: Goal[]; onAdd: () => void; onContribute: (g: Goal) => void; hideValues: boolean; }
export function Goals({ goals, onAdd, onContribute, hideValues }: GoalsProps) {
  const v = (val: number) => hideValues ? '•••' : fmt(val);
  return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      {goals.length === 0 && (
        <div className="empty-state">
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <IconTrendingUp size={28} color="var(--text3)" />
          </div>
          <div className="empty-title">Nenhuma meta criada</div>
          <div className="empty-desc">Defina objetivos financeiros para acompanhar seu progresso.</div>
        </div>
      )}
      {goals.map(g => {
        const pct = Math.min(Math.round((g.current / g.target) * 100), 100);
        const remaining = g.target - g.current;
        const daysLeft = Math.ceil((new Date(g.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        const monthsLeft = Math.max(Math.ceil(daysLeft / 30), 1);
        const GoalIcon = GOAL_ICON_MAP[g.icon] || GOAL_ICON_MAP.default;
        return (
          <div key={g.id} className="goal-card">
            <div className="goal-header">
              <div className="goal-emoji" style={{ background: 'var(--primary-light)' }}>
                <GoalIcon size={22} color="var(--primary)" />
              </div>
              <div className="goal-info" style={{ flex: 1 }}>
                <h3>{g.name}</h3>
                <p>Prazo: {new Date(g.deadline).toLocaleDateString('pt-BR')} · {daysLeft > 0 ? `${daysLeft} dias` : 'Vencido'}</p>
              </div>
              <span className={`badge ${pct >= 100 ? 'badge-green' : 'badge-yellow'}`}>{pct}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--primary)' }}>{v(g.current)}</span>
              <span style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>de {v(g.target)}</span>
            </div>
            <div className="progress-bar-wrap" style={{ height: 10 }}>
              <div className="progress-bar-fill fill-primary" style={{ width: `${pct}%` }} />
            </div>
            {pct < 100 && remaining > 0 && (
              <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--primary-light)', borderRadius: 10, fontSize: '0.8rem', color: 'var(--primary)' }}>
                Economize <strong>{fmt(remaining / monthsLeft)}/mês</strong> para atingir no prazo.
              </div>
            )}
            {pct >= 100 && <div className="alert alert-success" style={{ marginTop: 10 }}><IconCheck size={16} color="var(--green)" /><span className="alert-text"><strong>Meta atingida!</strong></span></div>}
            <button className="btn btn-outline" style={{ marginTop: 12, width: '100%', gap: 8 }} onClick={() => onContribute(g)}>
              <IconPlus size={16} /> Adicionar Contribuição
            </button>
          </div>
        );
      })}
      <button className="btn btn-primary" onClick={onAdd} style={{ marginTop: 8, gap: 8 }}>
        <IconPlus size={18} /> Nova Meta
      </button>
    </div>
  );
}

// ===== INVESTIMENTOS =====
interface InvProps { investments: Investment[]; onAdd: () => void; hideValues: boolean; }
export function Investments({ investments, onAdd, hideValues }: InvProps) {
  const v = (val: number) => hideValues ? '•••' : fmt(val);
  const totalInvested = investments.reduce((s, i) => s + i.amount, 0);
  const totalReturn = investments.reduce((s, i) => {
    const days = Math.floor((Date.now() - new Date(i.date).getTime()) / (1000 * 60 * 60 * 24));
    return s + i.amount * (Math.pow(1 + i.rate / 100, days / 365) - 1);
  }, 0);
  const typeColors: Record<string, string> = { 'Tesouro Direto': '#10b981', 'CDB': '#2563eb', 'LCI/LCA': '#f59e0b', 'Fundo Imobiliário': '#f59e0b', 'Ações': '#ef4444', 'Criptomoedas': '#8b5cf6' };
  return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      <div className="summary-grid" style={{ marginBottom: 20 }}>
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'var(--purple-light)' }}><IconBarChart size={18} color="var(--purple)" /></div>
          <div className="summary-label">Total Investido</div>
          <div className="summary-value text-purple">{v(totalInvested)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon" style={{ background: 'var(--green-light)' }}><IconTrendingUp size={18} color="var(--green)" /></div>
          <div className="summary-label">Rendimento Est.</div>
          <div className="summary-value text-green">+{v(totalReturn)}</div>
        </div>
      </div>
      {investments.map(inv => {
        const days = Math.floor((Date.now() - new Date(inv.date).getTime()) / (1000 * 60 * 60 * 24));
        const ret = inv.amount * (Math.pow(1 + inv.rate / 100, days / 365) - 1);
        const color = typeColors[inv.type] || '#8b5cf6';
        return (
          <div key={inv.id} className="card" style={{ borderLeft: `3px solid ${color}`, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{inv.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{inv.type} · {inv.rate}% a.a.</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color }}>{v(inv.amount)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--green)', marginTop: 2 }}>+{v(ret)}</div>
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: 8 }}>
              Aplicado em {new Date(inv.date).toLocaleDateString('pt-BR')} · {days} dias
            </div>
          </div>
        );
      })}
      <button className="btn btn-primary" onClick={onAdd} style={{ marginTop: 8, gap: 8 }}>
        <IconPlus size={18} /> Novo Investimento
      </button>
    </div>
  );
}

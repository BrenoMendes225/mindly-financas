'use client';
import { useState } from 'react';
import { Transaction, Account, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/data';
import {
  IconX, IconCheck, IconPlus, IconArrowUp, IconArrowDown, IconWallet,
  IconPlane, IconShield, IconLaptop, IconTarget, IconMap, IconStar,
  EXPENSE_CAT_ICONS, INCOME_CAT_ICONS,
} from '@/components/Icons';

// Re-export for convenience
export type { };

// ===== MODAL BASE =====
function ModalBase({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div className="modal-title" style={{ margin: 0 }}>{title}</div>
          <button onClick={onClose} style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer' }}>
            <IconX size={18} color="var(--text2)" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ===== CURRENCY INPUT =====
function CurrencyInput({ value, onChange, color, className = "amount-input" }: { value: string; onChange: (v: string) => void; color?: string; className?: string }) {
  const [display, setDisplay] = useState('');

  // Sincroniza o valor inicial (útil para edição)
  useState(() => {
    if (value) {
      const num = parseFloat(value);
      if (!isNaN(num)) setDisplay(num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    // Permite apenas números e UMA vírgula
    val = val.replace(/[^\d,]/g, '');
    const parts = val.split(',');
    if (parts.length > 2) val = parts[0] + ',' + parts.slice(1).join('');
    
    setDisplay(val);
    const numericStr = val.replace(',', '.');
    onChange(numericStr);
  };

  const handleBlur = () => {
    if (!display) return;
    const num = parseFloat(display.replace(/\./g, '').replace(',', '.'));
    if (!isNaN(num)) {
      const formatted = num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setDisplay(formatted);
      onChange(num.toString());
    }
  };

  return (
    <input
      className={className}
      type="text"
      inputMode="decimal"
      placeholder="0,00"
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      style={{ color: color || 'inherit' }}
    />
  );
}

// ===== MODAL: NOVA TRANSAÇÃO =====
interface TxModalProps { accounts: Account[]; onSave: (tx: Omit<Transaction, 'id'>) => void; onClose: () => void; editData?: Transaction | null; }
export function TransactionModal({ accounts, onSave, onClose, editData }: TxModalProps) {
  const [type, setType] = useState<'income' | 'expense'>(editData?.type ?? 'expense');
  const [amount, setAmount] = useState(editData?.amount.toString() ?? '');
  const [category, setCategory] = useState(editData?.category ?? '');
  const [account, setAccount] = useState(editData?.account ?? (accounts[0]?.name || ''));
  const [description, setDescription] = useState(editData?.description ?? '');
  const [date, setDate] = useState(editData?.date ?? new Date().toISOString().split('T')[0]);
  const [aiSuggestion, setAiSuggestion] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const catIcons = type === 'income' ? INCOME_CAT_ICONS : EXPENSE_CAT_ICONS;

  const suggestCategory = (desc: string) => {
    const lower = desc.toLowerCase();
    let suggested = '';
    if (/uber|taxi|onibus|metro|gasolina|posto|combustivel/.test(lower)) suggested = 'Transporte';
    else if (/mercado|supermercado|ifood|restaurante|padaria|lanche|pizza/.test(lower)) suggested = 'Alimentação';
    else if (/netflix|spotify|hbo|amazon|prime|disney|youtube|assinatura/.test(lower)) suggested = 'Assinaturas';
    else if (/farmácia|médico|hospital|exame|plano de saúde/.test(lower)) suggested = 'Saúde';
    else if (/aluguel|condomínio|energia|água|internet|luz/.test(lower)) suggested = 'Moradia';
    else if (/salário|pagamento/.test(lower) && type === 'income') suggested = 'Salário';
    else if (/freelance|projeto/.test(lower) && type === 'income') suggested = 'Freelance';
    if (suggested && suggested !== category) { setCategory(suggested); setAiSuggestion(suggested); }
    else if (!suggested) setAiSuggestion('');
  };

  const handleSave = () => {
    if (!amount || parseFloat(amount) <= 0) return alert('Insira um valor válido.');
    if (!category) return alert('Selecione uma categoria.');
    onSave({ type, amount: parseFloat(amount), category, account, description: description || category, date });
  };

  return (
    <ModalBase title={editData ? 'Editar Transação' : 'Nova Transação'} onClose={onClose}>
      <div className="type-toggle">
        <button className={`type-btn ${type === 'income' ? 'active-income' : ''}`} onClick={() => { setType('income'); setCategory(''); setAiSuggestion(''); }}>
          <IconArrowUp size={14} style={{ marginRight: 6 }} /> Receita
        </button>
        <button className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`} onClick={() => { setType('expense'); setCategory(''); setAiSuggestion(''); }}>
          <IconArrowDown size={14} style={{ marginRight: 6 }} /> Despesa
        </button>
      </div>

      <div style={{ textAlign: 'center', background: 'var(--surface2)', borderRadius: 16, padding: '12px 0', marginBottom: 20 }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text2)', fontWeight: 600, letterSpacing: '0.5px', marginBottom: 4, textTransform: 'uppercase' }}>Valor</div>
        <CurrencyInput
          value={amount}
          onChange={setAmount}
          color={type === 'income' ? 'var(--green)' : 'var(--red)'}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Descrição</label>
        <input className="form-input" placeholder="Ex: Supermercado, Salário..." value={description}
          onChange={e => { setDescription(e.target.value); suggestCategory(e.target.value); }} />
        {aiSuggestion && (
          <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
            <IconCheck size={12} color="var(--primary)" /> IA sugeriu categoria: <strong>{aiSuggestion}</strong>
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Categoria</label>
        <div className="cat-grid">
          {categories.map(c => {
            const CatIcon = catIcons[c] || IconWallet;
            return (
              <div key={c} className={`cat-item ${category === c ? 'selected' : ''}`} onClick={() => setCategory(c)}>
                <CatIcon size={20} color={category === c ? 'var(--primary)' : 'var(--text2)'} />
                <div className="cat-name">{c}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Conta</label>
        <select className="form-input" value={account} onChange={e => setAccount(e.target.value)}>
          {accounts.map(a => <option key={a.id}>{a.name}</option>)}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Data</label>
        <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      <button className="btn btn-primary" onClick={handleSave} style={{ gap: 8 }}>
        <IconCheck size={18} /> {editData ? 'Salvar Alterações' : 'Adicionar Transação'}
      </button>
    </ModalBase>
  );
}

// ===== MODAL: NOVA META =====
interface GoalModalProps { onSave: (data: any) => void; onClose: () => void; }
export function GoalModal({ onSave, onClose }: GoalModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('target');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('0');
  const [deadline, setDeadline] = useState('');

  const icons = [
    { id: 'plane', Icon: IconPlane },
    { id: 'shield', Icon: IconShield },
    { id: 'laptop', Icon: IconLaptop },
    { id: 'target', Icon: IconTarget },
    { id: 'map', Icon: IconMap },
    { id: 'star', Icon: IconStar },
  ];

  return (
    <ModalBase title="Nova Meta" onClose={onClose}>
      <div className="form-group">
        <label className="form-label">Ícone da Meta</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {icons.map(({ id, Icon }) => (
            <button key={id} onClick={() => setIcon(id)}
              style={{ width: 46, height: 46, borderRadius: 12, border: icon === id ? '2px solid var(--primary)' : '2px solid var(--border)', background: icon === id ? 'var(--primary-light)' : 'var(--surface2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={20} color={icon === id ? 'var(--primary)' : 'var(--text2)'} />
            </button>
          ))}
        </div>
      </div>
      <div className="form-group"><label className="form-label">Nome da Meta</label><input className="form-input" placeholder="Ex: Viagem para Europa" value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Valor Objetivo (R$)</label><CurrencyInput className="form-input" value={target} onChange={setTarget} /></div>
      <div className="form-group"><label className="form-label">Já economizei (R$)</label><CurrencyInput className="form-input" value={current} onChange={setCurrent} /></div>
      <div className="form-group"><label className="form-label">Data Alvo</label><input className="form-input" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} /></div>
      <button className="btn btn-primary" onClick={() => { if (!name || !target) return alert('Preencha nome e valor.'); onSave({ name, icon, target: parseFloat(target), current: parseFloat(current || '0'), deadline: deadline || '2027-12-31' }); }} style={{ gap: 8 }}>
        <IconCheck size={18} /> Criar Meta
      </button>
    </ModalBase>
  );
}

// ===== MODAL: CONTRIBUIÇÃO =====
interface ContribModalProps { goalName: string; onSave: (amount: number) => void; onClose: () => void; }
export function ContributeModal({ goalName, onSave, onClose }: ContribModalProps) {
  const [amount, setAmount] = useState('');
  return (
    <ModalBase title={`Contribuir: ${goalName}`} onClose={onClose}>
      <div style={{ background: 'var(--surface2)', borderRadius: 16, padding: '12px 0', marginBottom: 20, textAlign: 'center' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text2)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase' }}>Valor (R$)</div>
        <CurrencyInput value={amount} onChange={setAmount} color="var(--green)" />
      </div>
      <button className="btn btn-primary" onClick={() => { if (!amount || parseFloat(amount) <= 0) return alert('Valor inválido.'); onSave(parseFloat(amount)); }} style={{ gap: 8 }}>
        <IconCheck size={18} /> Adicionar Contribuição
      </button>
    </ModalBase>
  );
}

// ===== MODAL: INVESTIMENTO =====
interface InvModalProps { onSave: (data: any) => void; onClose: () => void; }
export function InvestmentModal({ onSave, onClose }: InvModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Tesouro Direto');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const types = ['Tesouro Direto', 'CDB', 'LCI/LCA', 'Ações', 'Fundo Imobiliário', 'Criptomoedas', 'Fundos'];
  return (
    <ModalBase title="Novo Investimento" onClose={onClose}>
      <div className="form-group"><label className="form-label">Nome</label><input className="form-input" placeholder="Ex: Tesouro Selic 2026" value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Tipo</label><select className="form-input" value={type} onChange={e => setType(e.target.value)}>{types.map(t => <option key={t}>{t}</option>)}</select></div>
      <div className="form-group"><label className="form-label">Valor Aplicado (R$)</label><CurrencyInput className="form-input" value={amount} onChange={setAmount} /></div>
      <div className="form-group"><label className="form-label">Rentabilidade (% a.a.)</label><CurrencyInput className="form-input" value={rate} onChange={setRate} /></div>
      <div className="form-group"><label className="form-label">Data da Aplicação</label><input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
      <button className="btn btn-primary" onClick={() => { if (!name || !amount) return alert('Preencha os campos obrigatórios.'); onSave({ name, type, amount: parseFloat(amount), rate: parseFloat(rate || '0'), date }); }} style={{ gap: 8 }}>
        <IconCheck size={18} /> Registrar Investimento
      </button>
    </ModalBase>
  );
}

// ===== MODAL: ORÇAMENTO =====
interface BudgetModalProps { onSave: (data: any) => void; onClose: () => void; }
export function BudgetModal({ onSave, onClose }: BudgetModalProps) {
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  return (
    <ModalBase title="Novo Orçamento" onClose={onClose}>
      <div className="form-group">
        <label className="form-label">Categoria</label>
        <div className="cat-grid">
          {EXPENSE_CATEGORIES.map(c => {
            const CatIcon = EXPENSE_CAT_ICONS[c] || IconWallet;
            return (
              <div key={c} className={`cat-item ${category === c ? 'selected' : ''}`} onClick={() => setCategory(c)}>
                <CatIcon size={20} color={category === c ? 'var(--primary)' : 'var(--text2)'} />
                <div className="cat-name">{c}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="form-group"><label className="form-label">Limite Mensal (R$)</label><CurrencyInput className="form-input" value={limit} onChange={setLimit} /></div>
      <button className="btn btn-primary" onClick={() => { if (!category || !limit) return alert('Preencha todos os campos.'); onSave({ category, limit: parseFloat(limit), spent: 0 }); }} style={{ gap: 8 }}>
        <IconCheck size={18} /> Criar Orçamento
      </button>
    </ModalBase>
  );
}

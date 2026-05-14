'use client';
import { useState } from 'react';
import { Account, Investment, fmt } from '@/lib/data';
import {
  IconUser, IconMoon, IconSun, IconEye, IconEyeOff, IconLock, IconKey,
  IconCloud, IconDownload, IconUpload, IconDatabase, IconChevronRight,
  IconLogOut, IconAlertTriangle, IconShield, IconBuilding, IconBarChart,
  IconRefreshCw, IconArrowRight, IconCheck, IconX,
} from '@/components/Icons';

interface MaisProps {
  darkMode: boolean;
  hideValues: boolean;
  onToggleDark: () => void;
  onToggleHide: () => void;
  accounts: Account[];
  investments: Investment[];
  onReset: () => void;
  onLogout: () => void;
  userName: string;
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <div className={`toggle ${on ? 'on' : ''}`} onClick={onClick}>
      <div className="toggle-thumb" />
    </div>
  );
}

function SettingsRow({ icon, label, value, onClick, danger }: { icon: React.ReactNode; label: string; value?: string; onClick?: () => void; danger?: boolean }) {
  return (
    <div className="settings-item" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="settings-icon" style={{ background: danger ? 'var(--red-light)' : 'var(--surface2)' }}>{icon}</div>
      <div className="settings-label" style={{ color: danger ? 'var(--red)' : 'var(--text)' }}>{label}</div>
      {value && <div style={{ fontSize: '0.8rem', color: 'var(--text2)', marginRight: 4 }}>{value}</div>}
      {onClick && <IconChevronRight size={16} color={danger ? 'var(--red)' : 'var(--text3)'} />}
    </div>
  );
}

// Modal de confirmação de reset
function ResetConfirmModal({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  const [inputValue, setInputValue] = useState('');
  const CONFIRM_PHRASE = 'REDEFINIR';
  const isValid = inputValue === CONFIRM_PHRASE;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />

        {/* Ícone de aviso */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: 24, background: 'var(--red-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <IconAlertTriangle size={36} color="var(--red)" />
          </div>
          <h2 style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: 8, color: 'var(--text)' }}>Ação Irreversível</h2>
          <p style={{ color: 'var(--text2)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            Esta ação irá <strong style={{ color: 'var(--red)' }}>excluir permanentemente</strong> todos os seus dados: transações, metas, orçamentos e investimentos. Esta ação <strong>não pode ser desfeita</strong>.
          </p>
        </div>

        {/* Lista do que será perdido */}
        <div style={{ background: 'var(--red-light)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
          {['Todas as transações', 'Todas as metas e contribuições', 'Todos os orçamentos', 'Todos os investimentos registrados'].map(item => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.85rem', color: 'var(--red)' }}>
              <IconX size={14} color="var(--red)" />
              {item}
            </div>
          ))}
        </div>

        {/* Campo de confirmação */}
        <div className="form-group">
          <label className="form-label" style={{ color: 'var(--text)' }}>
            Para confirmar, digite <strong style={{ color: 'var(--red)', letterSpacing: 1 }}>REDEFINIR</strong>
          </label>
          <input
            className="form-input"
            placeholder="Digite REDEFINIR para confirmar"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            style={{ borderColor: isValid ? 'var(--red)' : 'var(--border)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}
            autoComplete="off"
          />
        </div>

        <button
          className="btn"
          disabled={!isValid}
          onClick={onConfirm}
          style={{
            width: '100%', padding: '14px', borderRadius: 12, fontWeight: 700, fontSize: '0.95rem',
            background: isValid ? 'var(--red)' : 'var(--border)',
            color: isValid ? 'white' : 'var(--text3)',
            border: 'none', cursor: isValid ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s', marginBottom: 10,
          }}
        >
          <IconAlertTriangle size={18} color={isValid ? 'white' : 'var(--text3)'} style={{ marginRight: 8 }} />
          Redefinir Todos os Dados
        </button>
        <button className="btn btn-ghost" style={{ width: '100%' }} onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default function Mais({ darkMode, hideValues, onToggleDark, onToggleHide, accounts, investments, onReset, onLogout, userName }: MaisProps) {
  const [subPage, setSubPage] = useState<null | 'contas' | 'relatorio' | 'sobre'>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const totalInvested = investments.reduce((s, i) => s + i.amount, 0);
  const totalBalance = accounts.filter(a => a.includeInTotal).reduce((s, a) => s + a.balance, 0);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmReset = () => {
    setShowResetModal(false);
    onReset();
  };

  const handleLogoutConfirm = () => {
    setShowLogoutConfirm(false);
    onLogout();
  };

  if (subPage === 'contas') return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setSubPage(null)} style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <IconArrowRight size={18} style={{ transform: 'rotate(180deg)' }} color="var(--text)" />
        </button>
        <h2 style={{ fontWeight: 800 }}>Minhas Contas</h2>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text2)', marginBottom: 4 }}>Saldo Total Consolidado</div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>{fmt(totalBalance)}</div>
      </div>
      {accounts.map(acc => (
        <div key={acc.id} className="card" style={{ borderLeft: `3px solid ${acc.color}`, marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{acc.name}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text2)', textTransform: 'capitalize' }}>{acc.type === 'credit' ? 'Cartão de Crédito' : acc.type === 'savings' ? 'Poupança' : acc.type === 'wallet' ? 'Carteira' : 'Conta Corrente'}</div>
            </div>
            <div style={{ fontWeight: 800, color: acc.balance < 0 ? 'var(--red)' : acc.color, fontSize: '1.05rem' }}>{fmt(acc.balance)}</div>
          </div>
        </div>
      ))}
    </div>
  );

  if (subPage === 'relatorio') return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setSubPage(null)} style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', display: 'flex' }}>
          <IconArrowRight size={18} style={{ transform: 'rotate(180deg)' }} color="var(--text)" />
        </button>
        <h2 style={{ fontWeight: 800 }}>Relatório do Mês</h2>
      </div>
      <div className="summary-grid">
        <div className="summary-card"><div className="summary-icon" style={{ background: 'var(--green-light)' }}><IconBarChart size={18} color="var(--green)" /></div><div className="summary-label">Receitas</div><div className="summary-value text-green">{fmt(7300)}</div></div>
        <div className="summary-card"><div className="summary-icon" style={{ background: 'var(--red-light)' }}><IconBarChart size={18} color="var(--red)" /></div><div className="summary-label">Despesas</div><div className="summary-value text-red">{fmt(1500.90)}</div></div>
        <div className="summary-card"><div className="summary-icon" style={{ background: 'var(--primary-light)' }}><IconBarChart size={18} color="var(--primary)" /></div><div className="summary-label">Saldo</div><div className="summary-value text-primary">{fmt(5799.10)}</div></div>
        <div className="summary-card"><div className="summary-icon" style={{ background: 'var(--purple-light)' }}><IconBarChart size={18} color="var(--purple)" /></div><div className="summary-label">Transações</div><div className="summary-value text-purple">7</div></div>
      </div>
      <button className="btn btn-outline" style={{ marginTop: 16, gap: 8 }} onClick={() => alert('Exportação de PDF em breve!')}>
        <IconDownload size={16} /> Exportar Relatório
      </button>
    </div>
  );

  if (subPage === 'sobre') return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setSubPage(null)} style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', display: 'flex' }}>
          <IconArrowRight size={18} style={{ transform: 'rotate(180deg)' }} color="var(--text)" />
        </button>
        <h2 style={{ fontWeight: 800 }}>Sobre</h2>
      </div>
      <div className="card" style={{ textAlign: 'center', padding: 32, marginBottom: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: 22, background: 'linear-gradient(135deg,#2563eb,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <IconBarChart size={36} color="white" strokeWidth={1.5} />
        </div>
        <h2 style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: 6 }}>Mindly Finanças</h2>
        <p style={{ color: 'var(--text2)', fontSize: '0.85rem', marginBottom: 4 }}>Versão 1.0.0</p>
        <p style={{ color: 'var(--text2)', fontSize: '0.82rem' }}>Controle financeiro pessoal inteligente.</p>
      </div>
      <div className="card">
        {['Termos de Uso', 'Política de Privacidade', 'Suporte & Contato'].map(item => (
          <SettingsRow key={item} icon={<IconChevronRight size={16} color="var(--text2)" />} label={item} onClick={() => alert(`${item} — Em breve!`)} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="animate-in" style={{ paddingTop: 16 }}>
      {/* Perfil */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div className="avatar" style={{ width: 56, height: 56 }}>
          <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{userName.charAt(0).toUpperCase() || 'F'}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{userName || 'Mindly User'}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>usuario@mindly.app</div>
        </div>
        <button style={{ background: 'var(--surface2)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer' }}>
          <IconChevronRight size={18} color="var(--text3)" />
        </button>
      </div>

      {/* Atalhos */}
      <div className="summary-grid" style={{ marginBottom: 20 }}>
        <div className="summary-card" style={{ cursor: 'pointer' }} onClick={() => setSubPage('contas')}>
          <div className="summary-icon" style={{ background: 'var(--primary-light)' }}><IconBuilding size={18} color="var(--primary)" /></div>
          <div className="summary-label">Minhas Contas</div>
          <div className="summary-value text-primary">{accounts.length}</div>
        </div>
        <div className="summary-card" style={{ cursor: 'pointer' }} onClick={() => setSubPage('relatorio')}>
          <div className="summary-icon" style={{ background: 'var(--purple-light)' }}><IconBarChart size={18} color="var(--purple)" /></div>
          <div className="summary-label">Relatório</div>
          <div className="summary-value text-purple">Mai/26</div>
        </div>
      </div>

      {/* Preferências */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.72rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Preferências</div>
        <div className="toggle-wrap">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="settings-icon" style={{ background: 'var(--surface2)', width: 36, height: 36, flexShrink: 0 }}>
              {darkMode ? <IconMoon size={18} color="var(--text2)" /> : <IconSun size={18} color="var(--text2)" />}
            </div>
            <span className="toggle-label">Tema Escuro</span>
          </div>
          <Toggle on={darkMode} onClick={onToggleDark} />
        </div>
        <div className="toggle-wrap" style={{ borderBottom: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="settings-icon" style={{ background: 'var(--surface2)', width: 36, height: 36, flexShrink: 0 }}>
              {hideValues ? <IconEyeOff size={18} color="var(--text2)" /> : <IconEye size={18} color="var(--text2)" />}
            </div>
            <span className="toggle-label">Ocultar Valores</span>
          </div>
          <Toggle on={hideValues} onClick={onToggleHide} />
        </div>
      </div>

      {/* Segurança */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.72rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Segurança</div>
        <SettingsRow icon={<IconKey size={16} color="var(--text2)" />} label="Alterar Senha" onClick={() => alert('Em breve!')} />
        <SettingsRow icon={<IconShield size={16} color="var(--text2)" />} label="Biometria / Face ID" onClick={() => alert('Em breve!')} />
        <SettingsRow icon={<IconLock size={16} color="var(--text2)" />} label="PIN de Acesso" onClick={() => alert('Em breve!')} />
      </div>

      {/* Dados */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.72rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Dados e Backup</div>
        <SettingsRow icon={<IconCloud size={16} color="var(--text2)" />} label="Backup na Nuvem" value="Ativo" onClick={() => alert('Em breve!')} />
        <SettingsRow icon={<IconDownload size={16} color="var(--text2)" />} label="Exportar Dados (CSV)" onClick={() => alert('Em breve!')} />
        <SettingsRow icon={<IconUpload size={16} color="var(--text2)" />} label="Importar Dados" onClick={() => alert('Em breve!')} />
      </div>

      {/* Redefinir Dados */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.72rem', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Zona de Perigo</div>
        <SettingsRow
          icon={<IconRefreshCw size={16} color="var(--red)" />}
          label="Redefinir Todos os Dados"
          onClick={() => setShowResetModal(true)}
          danger
        />
      </div>

      {/* Sobre e Sair */}
      <button className="btn btn-ghost" style={{ marginBottom: 10, gap: 8 }} onClick={() => setSubPage('sobre')}>
        <IconDatabase size={16} /> Sobre o Mindly Finanças
      </button>
      <button className="btn btn-danger" style={{ width: '100%', gap: 8 }} onClick={() => setShowLogoutConfirm(true)}>
        <IconLogOut size={16} /> Sair da Conta
      </button>

      {/* Modal de Reset */}
      {showResetModal && (
        <ResetConfirmModal
          onConfirm={handleConfirmReset}
          onClose={() => setShowResetModal(false)}
        />
      )}

      {/* Modal de Logout */}
      {showLogoutConfirm && (
        <div className="modal-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--red-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <IconLogOut size={28} color="var(--red)" />
              </div>
              <h2 style={{ fontWeight: 800, fontSize: '1.15rem', marginBottom: 8 }}>Sair da conta?</h2>
              <p style={{ color: 'var(--text2)', fontSize: '0.88rem', lineHeight: 1.6 }}>Seus dados locais serão mantidos. Ao entrar novamente, tudo estará disponível.</p>
            </div>
            <button className="btn btn-danger" style={{ width: '100%', marginBottom: 10, gap: 8 }} onClick={handleLogoutConfirm}>
              <IconLogOut size={18} /> Confirmar Saída
            </button>
            <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => setShowLogoutConfirm(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

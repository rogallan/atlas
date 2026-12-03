'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  RotateCcw,
  UserCheck,
  Menu,
  Sparkles,
  ChevronDown,
  ShieldCheck,
  BarChart3,
  MessageSquare,
  Network,
  ExternalLink,
} from 'lucide-react';
import { CustomerSummary } from '../../types/api';

interface NavbarProps {
  activeCustomer: CustomerSummary | null;
  onCustomerChange: (customer: CustomerSummary) => void;
  customers: CustomerSummary[];
  onResetSession: () => void;
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  activeView?: 'chat' | 'evals' | 'metrics' | 'architecture';
  onViewChange?: (view: 'chat' | 'evals' | 'metrics' | 'architecture') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCustomer,
  onCustomerChange,
  customers,
  onResetSession,
  toggleSidebar,
  activeView = 'chat',
  onViewChange,
}) => {
  const [isOpsDropdownOpen, setIsOpsDropdownOpen] = useState(false);
  const opsDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (opsDropdownRef.current && !opsDropdownRef.current.contains(e.target as Node)) {
        setIsOpsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Helper for customer initials
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getSegmentColor = (segment?: string) => {
    switch (segment) {
      case 'PRIVATE':
        return { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc', border: 'rgba(168, 85, 247, 0.35)' };
      case 'PRIME':
        return { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.35)' };
      case 'CORPORATE':
        return { bg: 'rgba(234, 179, 8, 0.15)', text: '#facc15', border: 'rgba(234, 179, 8, 0.35)' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.15)', text: '#94a3b8', border: 'rgba(100, 116, 139, 0.35)' };
    }
  };

  const activeSegment = getSegmentColor(activeCustomer?.segment);

  return (
    <header
      className="navbar-header"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.25rem',
        backgroundColor: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        zIndex: 40,
        height: '62px',
        minHeight: '62px',
        maxHeight: '62px',
        flexShrink: 0,
        boxSizing: 'border-box',
        width: '100%',
        gap: '1rem',
      }}
    >
      {/* Left: Hamburger & Brand */}
      <div
        className="navbar-left-group"
        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}
      >
        <button
          id="btn-toggle-sidebar"
          onClick={toggleSidebar}
          aria-label="Alternar menu de microserviços MCP"
          title="Alternar menu lateral"
          className="navbar-toggle-btn"
          style={{
            background: 'rgba(37, 99, 235, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            color: '#60a5fa',
            borderRadius: 'var(--radius-md)',
            width: '38px',
            height: '38px',
            minWidth: '38px',
            minHeight: '38px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.2s ease',
          }}
        >
          <Menu size={19} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-glow)',
              flexShrink: 0,
            }}
          >
            <Sparkles size={18} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                ATLAS
              </span>
              <span
                className="navbar-badge-copilot"
                style={{
                  fontSize: '0.65rem',
                  backgroundColor: 'rgba(37, 99, 235, 0.18)',
                  color: '#60a5fa',
                  padding: '0.12rem 0.5rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  border: '1px solid rgba(59, 130, 246, 0.35)',
                }}
              >
                BANKING COPILOT
              </span>
            </div>
            <p className="navbar-brand-subtitle" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: '1.1', marginTop: '1px' }}>
              Agência Digital & Governança BACEN
            </p>
          </div>
        </div>
      </div>

      {/* Center: Active Customer Spotlight (Prominently Centered on Desktop, Hidden on Mobile) */}
      <div
        className="navbar-center-group navbar-customer-center"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: '0 1 auto',
          minWidth: 0,
        }}
      >
        <div
          className="navbar-customer-spotlight"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(23, 32, 51, 0.95)',
            border: '1px solid rgba(59, 130, 246, 0.35)',
            borderRadius: 'var(--radius-md)',
            padding: '0.3rem 0.65rem 0.3rem 0.45rem',
            gap: '0.6rem',
            boxShadow: 'var(--shadow-sm)',
            minWidth: '200px',
            maxWidth: '280px',
            boxSizing: 'border-box',
          }}
        >
          {/* Avatar Icon */}
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.78rem',
              fontWeight: 800,
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)',
            }}
          >
            {activeCustomer ? getInitials(activeCustomer.name) : <UserCheck size={16} />}
          </div>

          {/* Customer Info & Dropdown */}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1px' }}>
              <span
                className="navbar-customer-label"
                style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}
              >
                Cliente em Foco
              </span>
              {activeCustomer && (
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    padding: '0.05rem 0.35rem',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: activeSegment.bg,
                    color: activeSegment.text,
                    border: `1px solid ${activeSegment.border}`,
                  }}
                >
                  {activeCustomer.segment}
                </span>
              )}
            </div>

            {/* Native Select with custom styling & full width */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
              <select
                id="select-active-customer"
                value={activeCustomer?.id || ''}
                onChange={(e) => {
                  const selected = customers.find((c) => c.id === e.target.value);
                  if (selected) onCustomerChange(selected);
                }}
                disabled={customers.length === 0}
                style={{
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: customers.length === 0 ? 'not-allowed' : 'pointer',
                  outline: 'none',
                  paddingRight: '1.4rem',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {customers.length === 0 ? (
                  <option value="" style={{ background: '#111827', color: '#94a3b8' }}>
                    Carregando...
                  </option>
                ) : (
                  customers.map((c) => (
                    <option key={c.id} value={c.id} style={{ background: '#111827', color: '#f8fafc' }}>
                      {c.name} ({c.id})
                    </option>
                  ))
                )}
              </select>
              <ChevronDown
                size={14}
                color="#60a5fa"
                style={{
                  position: 'absolute',
                  right: '0.1rem',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: View Switcher Dropdown (Chat + Evals + Metrics), Manager & Reset */}
      <div
        className="navbar-right-group"
        style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}
      >
        {onViewChange && (
          <nav aria-label="Alternar Visões">
            {/* Unified View Selector Dropdown */}
            <div ref={opsDropdownRef} style={{ position: 'relative' }}>
              <button
                id="btn-view-dropdown-trigger"
                className="navbar-view-trigger"
                onClick={() => setIsOpsDropdownOpen((prev) => !prev)}
                aria-expanded={isOpsDropdownOpen}
                aria-haspopup="true"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  color: '#ffffff',
                  border: isOpsDropdownOpen
                    ? '1px solid rgba(59, 130, 246, 0.6)'
                    : '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.38rem 0.75rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                  e.currentTarget.style.backgroundColor = 'rgba(30, 41, 59, 0.95)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isOpsDropdownOpen
                    ? 'rgba(59, 130, 246, 0.6)'
                    : 'var(--border-color)';
                  e.currentTarget.style.backgroundColor = 'rgba(15, 23, 42, 0.85)';
                }}
              >
                {activeView === 'chat' && (
                  <>
                    <MessageSquare size={14} color="#60a5fa" />
                    <span>Copilot Chat</span>
                  </>
                )}
                {activeView === 'evals' && (
                  <>
                    <ShieldCheck size={14} color="#60a5fa" />
                    <span>Evals & Harness</span>
                  </>
                )}
                {activeView === 'metrics' && (
                  <>
                    <BarChart3 size={14} color="#34d399" />
                    <span>Métricas & Custo</span>
                  </>
                )}
                {activeView === 'architecture' && (
                  <>
                    <Network size={14} color="#a78bfa" />
                    <span>Arquitetura</span>
                  </>
                )}
                <ChevronDown
                  size={13}
                  style={{
                    transform: isOpsDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                    opacity: 0.7,
                    marginLeft: '2px',
                  }}
                />
              </button>

              {/* Floating Menu containing all 3 views */}
              {isOpsDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '225px',
                    backgroundColor: 'rgba(15, 23, 42, 0.98)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.35rem',
                    boxShadow: 'var(--shadow-lg), 0 8px 24px rgba(0, 0, 0, 0.6)',
                    zIndex: 60,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    animation: 'fadeIn 0.15s ease-out',
                  }}
                >
                  {/* Copilot Chat option */}
                  <button
                    id="tab-view-chat"
                    onClick={() => {
                      onViewChange('chat');
                      setIsOpsDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: activeView === 'chat' ? 'rgba(37, 99, 235, 0.25)' : 'transparent',
                      color: activeView === 'chat' ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      if (activeView !== 'chat') e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeView !== 'chat') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <MessageSquare size={16} color="#60a5fa" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: activeView === 'chat' ? '#ffffff' : 'var(--text-primary)' }}>
                        Copilot Chat
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                        Atendimento bancário inteligente
                      </div>
                    </div>
                  </button>

                  {/* Evals & Harness option */}
                  <button
                    id="tab-view-evals"
                    onClick={() => {
                      onViewChange('evals');
                      setIsOpsDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: activeView === 'evals' ? 'rgba(37, 99, 235, 0.25)' : 'transparent',
                      color: activeView === 'evals' ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      if (activeView !== 'evals') e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeView !== 'evals') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <ShieldCheck size={16} color="#60a5fa" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: activeView === 'evals' ? '#ffffff' : 'var(--text-primary)' }}>
                        Evals & Harness
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                        Scorecards e Golden Datasets
                      </div>
                    </div>
                  </button>

                  {/* Métricas & Custo option */}
                  <button
                    id="tab-view-metrics"
                    onClick={() => {
                      onViewChange('metrics');
                      setIsOpsDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: activeView === 'metrics' ? 'rgba(37, 99, 235, 0.25)' : 'transparent',
                      color: activeView === 'metrics' ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      if (activeView !== 'metrics') e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeView !== 'metrics') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <BarChart3 size={16} color="#34d399" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: activeView === 'metrics' ? '#ffffff' : 'var(--text-primary)' }}>
                        Métricas & Custo
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                        Latência e contabilidade de tokens
                      </div>
                    </div>
                  </button>

                  {/* Arquitetura da Solução option */}
                  <button
                    id="tab-view-architecture"
                    onClick={() => {
                      onViewChange('architecture');
                      setIsOpsDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: activeView === 'architecture' ? 'rgba(37, 99, 235, 0.25)' : 'transparent',
                      color: activeView === 'architecture' ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      if (activeView !== 'architecture') e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeView !== 'architecture') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Network size={16} color="#a78bfa" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: activeView === 'architecture' ? '#ffffff' : 'var(--text-primary)' }}>
                        Arquitetura da Solução
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                        Desenho interativo das 6 fronteiras
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </nav>
        )}

        {/* Direct Link to Architecture Diagram */}
        <a
          id="link-architecture-diagram"
          href="/architecture.html"
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir desenho geral da solução em nova aba"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.38rem',
            backgroundColor: 'rgba(139, 92, 246, 0.12)',
            border: '1px solid rgba(167, 139, 250, 0.35)',
            color: '#c4b5fd',
            fontSize: '0.78rem',
            fontWeight: 600,
            padding: '0.42rem 0.7rem',
            borderRadius: 'var(--radius-md)',
            textDecoration: 'none',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.borderColor = 'rgba(167, 139, 250, 0.7)';
            e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.25)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#c4b5fd';
            e.currentTarget.style.borderColor = 'rgba(167, 139, 250, 0.35)';
            e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.12)';
          }}
        >
          <Network size={14} />
          <span className="navbar-new-chat-text">Arquitetura</span>
          <ExternalLink size={11} style={{ opacity: 0.75 }} />
        </a>

        {/* Manager Badge */}
        <div
          className="navbar-manager-badge"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          <span>MGR-001</span>
        </div>

        {/* Reset Session Button */}
        <button
          id="btn-reset-session"
          onClick={onResetSession}
          title="Limpar contexto e iniciar nova conversa"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            fontSize: '0.78rem',
            fontWeight: 600,
            padding: '0.45rem 0.75rem',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
            e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)';
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
          }}
        >
          <RotateCcw size={14} />
          <span className="navbar-new-chat-text">Nova Conversa</span>
        </button>
      </div>
    </header>
  );
};

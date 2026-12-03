'use client';

import React, { useState, useEffect } from 'react';
import { CustomerSummary, MCPMenuItem } from '../types/api';
import { Navbar } from '../components/layout/Navbar';
import { SidebarMenu } from '../components/menu/SidebarMenu';
import { ChatContainer } from '../components/chat/ChatContainer';
import { SourceDrawer } from '../components/citations/SourceDrawer';
import { EvalsDashboard } from '../components/evals/EvalsDashboard';
import { MetricsDashboard } from '../components/ops/MetricsDashboard';
import { useChat } from '../hooks/useChat';

export default function Home() {
  const [activeView, setActiveView] = useState<'chat' | 'evals' | 'metrics' | 'architecture'>('chat');
  const [customerList, setCustomerList] = useState<CustomerSummary[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<CustomerSummary | null>(null);
  const [menuItems, setMenuItems] = useState<MCPMenuItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Responsive sidebar: open by default on desktop, closed by default on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch customers and MCP menus dynamically from the backend repository
  useEffect(() => {
    async function loadServerData() {
      try {
        const [custRes, menuRes] = await Promise.all([
          fetch('/v1/customers'),
          fetch('/v1/mcp-menus'),
        ]);

        if (custRes.ok) {
          const custData: CustomerSummary[] = await custRes.json();
          if (Array.isArray(custData) && custData.length > 0) {
            setCustomerList(custData);
            setActiveCustomer(custData[0]);
          }
        } else {
          console.error(`Falha ao obter clientes do servidor: ${custRes.status}`);
        }

        if (menuRes.ok) {
          const menuData: MCPMenuItem[] = await menuRes.json();
          if (Array.isArray(menuData)) {
            setMenuItems(menuData);
          }
        } else {
          console.error(`Falha ao obter menus MCP do servidor: ${menuRes.status}`);
        }
      } catch (err) {
        console.error('Erro de conexão ao carregar dados do servidor:', err);
      }
    }

    loadServerData();
  }, []);

  const {
    messages,
    isLoading,
    toolStatus,
    activeCitation,
    setActiveCitation,
    sendMessage,
    resetSession,
    handleHitlConfirm,
    handleHitlCancel,
    messagesEndRef,
  } = useChat(activeCustomer);

  const handleSelectQueryFromMenu = (prompt: string) => {
    // If user clicked a query while in evals view, switch back to chat view
    if (activeView !== 'chat') {
      setActiveView('chat');
    }
    sendMessage(prompt);
    // On mobile devices, close drawer after picking a query to show the chat
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar with MCP Menus & Customer Database */}
      <SidebarMenu
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeCustomer={activeCustomer}
        customers={customerList}
        onCustomerChange={setActiveCustomer}
        menuItems={menuItems}
        onSelectQuery={handleSelectQueryFromMenu}
      />

      {/* Main Workspace */}
      <div className="main-wrapper">
        <Navbar
          activeCustomer={activeCustomer}
          onCustomerChange={setActiveCustomer}
          customers={customerList}
          onResetSession={resetSession}
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          isSidebarOpen={isSidebarOpen}
          activeView={activeView}
          onViewChange={setActiveView}
        />

        {activeView === 'chat' ? (
          <>
            <ChatContainer
              messages={messages}
              isLoading={isLoading}
              toolStatus={toolStatus}
              onSendMessage={sendMessage}
              onCitationClick={setActiveCitation}
              onHitlConfirm={handleHitlConfirm}
              onHitlCancel={handleHitlCancel}
              messagesEndRef={messagesEndRef}
            />

            {/* Slide-out Source Drawer */}
            <SourceDrawer
              citation={activeCitation}
              onClose={() => setActiveCitation(null)}
            />
          </>
        ) : activeView === 'evals' ? (
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <EvalsDashboard />
          </div>
        ) : activeView === 'metrics' ? (
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <MetricsDashboard />
          </div>
        ) : (
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <iframe
              src="/architecture.html"
              title="ATLAS — Desenho Geral da Solução"
              style={{ width: '100%', height: '100%', border: 'none', flex: 1 }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

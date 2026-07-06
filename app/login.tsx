"use client";
import React, { useState } from 'react';
import "./globals.css";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Enviando para o banco de dados:", { email, password });
    // Insira aqui o código para enviar ao seu banco de dados 
    // ex: const response = await fetch('/api/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  };

  return (
    <div className="login-container">
      {/* Left Side: Branding & Info */}
      <div className="login-left">
        <div className="login-left-content">
          <div className="brand-logo">
            <div className="logo-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="brand-name">SmartDesk</span>
          </div>

          <div className="dashboard-preview">
            <div className="dashboard-card">
              <div className="dashboard-header">
                <div className="dashboard-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <span>Live Dashboard</span>
              </div>
              <div className="dashboard-stats">
                <div className="stat-item">
                  <span className="stat-number">48</span>
                  <span className="stat-label">Abertos</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">23</span>
                  <span className="stat-label">Em Andamento</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">142</span>
                  <span className="stat-label">Resolvidos</span>
                </div>
              </div>
            </div>

            <div className="ticket-list">
              <div className="ticket-item">
                <span className="dot dot-red"></span>
                <span>Falha na conexão VPN</span>
              </div>
              <div className="ticket-item">
                <span className="dot dot-yellow"></span>
                <span>Problema de sincronização do Outlook</span>
              </div>
              <div className="ticket-item">
                <span className="dot dot-green"></span>
                <span>Impressora offline</span>
              </div>
            </div>

            <div className="circle-decoration-1"></div>
            <div className="circle-decoration-2"></div>
            <div className="circle-decoration-3"></div>
          </div>

          <div className="marketing-text">
            <h1>Utiliza IA<br />Automação Inteligente</h1>
            <p>Resolva tickets mais rápido, gerencie ativos de forma mais inteligente e mantenha sua equipe produtiva com automação inteligente.</p>
            <div className="marketing-stats">
              <span>98% SLA</span>
              <span>2.4h Resposta Média</span>
              <span>4.9★ Classificação</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="login-right">
        <div className="login-form-container">
          <div className="login-header">
            <h2>Bem-vindo</h2>
            <p>Faça login para continuar</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Endereço e-mail</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="Digite seu e-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Senha</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="action-icon"
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-actions">
              <label className="checkbox-container">
                <input type="checkbox" defaultChecked className="checkbox-input" />
                <span className="checkmark"></span>
                Lembre-me
              </label>
              <a href="#" className="forgot-password">Esqueceu sua senha?</a>
            </div>

            <button type="submit" className="btn-primary">
              Entrar no sistema
            </button>
          </form>

          <div className="divider">
            <span>ou continue com</span>
          </div>

          <button type="button" className="btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            Entrada Única
          </button>

          <div className="security-notice">
            Protegido por segurança de nível empresarial. Ao entrar você concorda com nossos <a href="#">Termos de Serviço</a>.
          </div>
        </div>
      </div>

      <button className="help-button" aria-label="Help">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </button>
    </div>
  );
};

export default LoginPage;

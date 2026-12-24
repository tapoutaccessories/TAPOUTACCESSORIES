import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Loader2,
  LogOut,
  Package,
  Receipt,
  ShieldCheck,
  Users,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import Logo from '../components/common/Logo';
import AdminLogin from '../components/admin/AdminLogin';
import ProductsTab from '../components/admin/ProductsTab';
import OrdersTab from '../components/admin/OrdersTab';
import AdminsTab from '../components/admin/AdminsTab';
import { apiFetch } from '../utils/api';
import { STORE_CONFIG } from '../config/store';
import { useToast } from '../context/ToastContext';

export default function Admin() {
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const { addToast } = useToast();

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const data = await apiFetch('/api/admin/auth/me');
      setAdmin(data.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleUnauthorized = useCallback(() => {
    setAdmin(null);
    addToast('Session expired. Please sign in again.', 'error');
  }, [addToast]);

  const handleLogout = async () => {
    try {
      await apiFetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // clear UI session even on network hiccup
    } finally {
      setAdmin(null);
      setActiveTab('products');
      addToast('Signed out of Admin Vault', 'info');
    }
  };

  const tabs = [
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: Receipt },
    ...(admin?.role === 'super_admin'
      ? [{ id: 'admins', label: 'Admins', icon: Users }]
      : []),
  ];

  return (
    <>
      <SEOHead
        fullTitle="Admin Vault | Tap Out Accessories"
        description="Protected store administration panel for Tap Out Accessories."
        canonicalPath={STORE_CONFIG.adminPath}
        noindex
      />

      {checkingAuth ? (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-ink">
          <Loader2 size={26} className="animate-spin text-steel" />
          <span className="text-[11px] uppercase tracking-[0.25em] text-steel">
            Verifying Vault Session...
          </span>
        </div>
      ) : !admin ? (
        <AdminLogin
          onLoginSuccess={(loggedInAdmin) => {
            setAdmin(loggedInAdmin);
            addToast(`Welcome back, ${loggedInAdmin.username}`);
          }}
        />
      ) : (
        <div className="min-h-screen bg-ink text-bone">
          <header className="sticky top-0 z-30 border-b border-steel/25 bg-charcoal/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 min-w-0">
                <Logo idSuffix="admin-login" size="sm" />
                <span className="hidden sm:inline-flex items-center gap-1 border border-steel/35 bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-steel">
                  <ShieldCheck size={12} /> Admin
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden md:flex items-center gap-2 border border-steel/20 bg-ink px-3 py-1.5 text-xs">
                  <span className="text-bone font-medium">{admin.username}</span>
                  <span className="border border-steel/35 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-steel">
                    {admin.role}
                  </span>
                </div>

                <Link
                  to="/"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-steel/30 bg-ink px-3 text-[11px] uppercase tracking-widest text-steel hover:border-bone hover:text-bone transition-colors"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Storefront</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-red-400/40 bg-ink px-3 text-[11px] uppercase tracking-widest text-red-300 hover:bg-[#9B0000] hover:text-bone transition-colors"
                >
                  <LogOut size={13} />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <div className="border-t border-steel/15 bg-ink/70">
              <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex min-h-[46px] shrink-0 items-center gap-2 border-b-2 px-4 text-xs font-semibold uppercase tracking-widest transition-colors ${
                        active
                          ? 'border-bone text-bone'
                          : 'border-transparent text-steel/75 hover:text-bone'
                      }`}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {activeTab === 'products' && (
              <ProductsTab onUnauthorized={handleUnauthorized} />
            )}
            {activeTab === 'orders' && (
              <OrdersTab onUnauthorized={handleUnauthorized} />
            )}
            {activeTab === 'admins' && admin.role === 'super_admin' && (
              <AdminsTab
                currentAdmin={admin}
                onUnauthorized={handleUnauthorized}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}

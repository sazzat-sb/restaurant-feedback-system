
import React, { useState, useEffect } from 'react';
import { AppView, AdminUser, Restaurant } from './types.ts';
import CustomerForm from './components/CustomerForm.tsx';
import AdminLogin from './components/AdminLogin.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import SuperAdminDashboard from './components/SuperAdminDashboard.tsx';
import SuperAdminLogin from './components/SuperAdminLogin.tsx';
import ThankYou from './components/ThankYou.tsx';
import { getRestaurantBySlug } from './store.ts';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('customer');
  const [admin, setAdmin] = useState<AdminUser>({ isAuthenticated: false, username: null });
  const [currentRestaurant, setCurrentRestaurant] = useState<Restaurant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleNavigation = async () => {
      setIsLoading(true);
      
      const hash = window.location.hash.replace('#', '');
      const pathSegments = window.location.pathname.split('/').filter(segment => 
        segment && segment !== 'index.html' && segment !== 'index.htm'
      );
      const firstPathSegment = pathSegments[0] || null;
      
      if (hash === 'super-admin' || firstPathSegment === 'super-admin') {
        if (admin.isAuthenticated && admin.isSuperAdmin) {
          setView('super_admin_dashboard');
        } else {
          setView('super_admin_login');
        }
        setIsLoading(false);
        return;
      }

      if (hash === 'admin' || firstPathSegment === 'admin') {
        if (admin.isAuthenticated && !admin.isSuperAdmin) {
          setView('admin_dashboard');
        } else {
          setView('admin_login');
        }
        setIsLoading(false);
        return;
      }

      let slug = firstPathSegment;
      if (!slug && hash && !['admin', 'super-admin', 'feedback', ''].includes(hash)) {
        slug = hash;
      }

      if (slug) {
        try {
          const restaurant = await getRestaurantBySlug(slug);
          if (restaurant) {
            setCurrentRestaurant(restaurant);
            setView('customer');
            setIsLoading(false);
            return;
          }
        } catch (err) {
          console.error("Routing error:", err);
        }
      }

      setView('not_found');
      setIsLoading(false);
    };

    handleNavigation();
    window.addEventListener('hashchange', handleNavigation);
    window.addEventListener('popstate', handleNavigation);
    
    return () => {
      window.removeEventListener('hashchange', handleNavigation);
      window.removeEventListener('popstate', handleNavigation);
    };
  }, [admin.isAuthenticated, admin.isSuperAdmin]);

  const currentBaseUrl = window.location.origin + window.location.pathname;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-600 border-t-transparent"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-900/40">Syncing Instance...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-grow">
        {view === 'customer' && currentRestaurant && (
          <CustomerForm restaurant={currentRestaurant} onSuccess={() => setView('thank_you')} />
        )}
        {view === 'admin_login' && (
          <AdminLogin onLoginSuccess={(u, rid) => setAdmin({ isAuthenticated: true, username: u, restaurantId: rid, isSuperAdmin: false })} />
        )}
        {view === 'admin_dashboard' && admin.restaurantId && (
          <AdminDashboard restaurantId={admin.restaurantId} onLogout={() => setAdmin({ isAuthenticated: false, username: null })} />
        )}
        {view === 'super_admin_login' && (
          <SuperAdminLogin onLoginSuccess={(u) => setAdmin({ isAuthenticated: true, username: u, isSuperAdmin: true })} />
        )}
        {view === 'super_admin_dashboard' && (
          <SuperAdminDashboard onLogout={() => setAdmin({ isAuthenticated: false, username: null })} />
        )}
        {view === 'thank_you' && (
          <ThankYou restaurant={currentRestaurant} onGoBack={() => setView('customer')} />
        )}
        
        {view === 'not_found' && (
          <div className="flex flex-col items-center justify-center min-h-screen text-center p-8 bg-amber-50/30">
            <h1 className="text-9xl font-serif font-bold text-amber-900/10 mb-[-2rem]">404</h1>
            <div className="z-10 bg-white/40 backdrop-blur-md p-10 rounded-3xl border border-amber-100 shadow-xl max-w-md">
               <h2 className="text-3xl font-serif font-bold text-amber-900 mb-2">Portal Access Required</h2>
               <p className="text-amber-800/60 mb-6 leading-relaxed text-sm">
                 আপনার রেটিং পেজটি দেখতে ইউআরএল-এর শেষে রেস্টুরেন্টের নাম যোগ করুন।
               </p>
               
               <div className="bg-amber-100/50 p-4 rounded-xl mb-8 text-left">
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-900 mb-2 opacity-50">Example for Testing:</p>
                  <code className="text-[11px] text-amber-900 font-mono break-all block bg-white p-2 rounded border border-amber-200">
                    {currentBaseUrl}#arabian
                  </code>
               </div>

               <div className="flex flex-col gap-3">
                  <button onClick={() => window.location.hash = 'admin'} className="bg-[#4a2c2a] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#5d3a38] transition-colors">Owner Login</button>
                  <button onClick={() => window.location.hash = 'super-admin'} className="text-indigo-600 font-bold text-[10px] uppercase tracking-widest hover:text-indigo-800 transition-colors">Global Admin</button>
               </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="bg-white border-t p-6 text-center">
        <p className="text-[10px] text-gray-400 uppercase tracking-[0.3em] font-black">© 2025 Feedback Engine SaaS</p>
      </footer>
    </div>
  );
};

export default App;

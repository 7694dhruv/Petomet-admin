import { useState, useEffect } from 'react';
import Sidebar from './components/sidebar';
import Navbar from './components/navbar';
import { setSessionExpiryCallback } from './utils/errorHandler';
import { RefreshCw } from 'lucide-react';

// Page Component Frameworks
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Subcategories from './pages/Subcategories';
import Settings from './pages/Settings';
import ProfilePage from './pages/ourprofile';
import Blogs from './pages/Blogs';
import BannersPage from './pages/Banners';
import PopupsPage from './pages/Popups';
import PromosPage from './pages/Promos';
import CampaignsPage from './pages/Campaigns';
import Login from './pages/Login';
import AdminManagement from './pages/AdminManagement';
import UsersPage from './pages/Users';
import UserAnalyticsPage from './pages/UserAnalytics';
import InventoryPage from './pages/Inventory';
import BulkOrders from './pages/BulkOrders';
import Orders from './pages/Orders';
import ActiveCarts from './pages/ActiveCarts';
import Coupons from './pages/Coupons';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize sidebar state based on screen size on mount
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, []);

  // Verification helper for current session
  const verifySession = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setIsAuthenticated(false);
      setUser(null);
      setLoading(false);
      window.location.hash = 'login';
      return;
    }

    try {
      const response = await fetch('/api/admin/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error('Session invalid');
      }

      const data = await response.json();
      if (!data.isActive) {
        handleLogout();
        alert('Your account is deactivated. Session terminated.');
        return;
      }

      setUser(data);
      setIsAuthenticated(true);
      if (window.location.hash === '' || window.location.hash === '#login') {
        window.location.hash = 'dashboard';
      }
    } catch (err) {
      localStorage.removeItem('adminToken');
      setIsAuthenticated(false);
      setUser(null);
      window.location.hash = 'login';
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifySession();

    setSessionExpiryCallback(() => {
      localStorage.removeItem('adminToken');
      setIsAuthenticated(false);
      setUser(null);
      window.location.hash = 'login';
    });
    return () => setSessionExpiryCallback(null);
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('adminToken');
    try {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Logout error:', err.message);
    }
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setUser(null);
    window.location.hash = 'login';
  };

  useEffect(() => {
    const handleHashChange = () => {
      const currentHash = window.location.hash.replace('#', '');
      const validPages = ['dashboard', 'analytics', 'products', 'categories', 'subcategories', 'blogs', 'banners', 'popups', 'promos', 'campaigns', 'settings', 'ourprofile', 'admin-management', 'login', 'users', 'users-active', 'users-inactive', 'users-deleted', 'user-analytics', 'activity-logs', 'search-analytics', 'product-analytics', 'login-analytics', 'inventory', 'inventory-history', 'inventory-reports', 'bulk-orders', 'orders', 'active-carts', 'coupons'];

      if (!isAuthenticated) {
        if (currentHash !== 'login') {
          window.location.hash = 'login';
        }
        setActivePage('login');
        return;
      }

      // If authenticated and tries to visit login page, redirect to dashboard
      if (currentHash === 'login') {
        window.location.hash = 'dashboard';
        setActivePage('dashboard');
        return;
      }

      if (validPages.includes(currentHash)) {
        // Only allow SUPER_ADMIN to see admin-management and users-deleted
        if (currentHash === 'admin-management' && user?.role !== 'SUPER_ADMIN') {
          window.location.hash = 'dashboard';
          setActivePage('dashboard');
        } else if (currentHash === 'users-deleted' && user?.role !== 'SUPER_ADMIN') {
          window.location.hash = 'dashboard';
          setActivePage('dashboard');
        } else {
          setActivePage(currentHash);
        }
      } else {
        window.location.hash = 'dashboard';
        setActivePage('dashboard');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated, user]);

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'analytics':
        return <Analytics />;
      case 'users':
        return <UsersPage viewMode="all" currentUser={user} />;
      case 'users-active':
        return <UsersPage viewMode="active" currentUser={user} />;
      case 'users-inactive':
        return <UsersPage viewMode="inactive" currentUser={user} />;
      case 'users-deleted':
        return <UsersPage viewMode="deleted" currentUser={user} />;
      case 'user-analytics':
        return <UserAnalyticsPage viewTab="dashboard" currentUser={user} />;
      case 'activity-logs':
        return <UserAnalyticsPage viewTab="logs" currentUser={user} />;
      case 'search-analytics':
        return <UserAnalyticsPage viewTab="search" currentUser={user} />;
      case 'product-analytics':
        return <UserAnalyticsPage viewTab="product" currentUser={user} />;
      case 'login-analytics':
        return <UserAnalyticsPage viewTab="login" currentUser={user} />;
      case 'inventory':
        return <InventoryPage viewTab="dashboard" currentUser={user} />;
      case 'inventory-history':
        return <InventoryPage viewTab="history" currentUser={user} />;
      case 'inventory-reports':
        return <InventoryPage viewTab="reports" currentUser={user} />;
      case 'products':
        return <Products defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'bulk-orders':
        return <BulkOrders defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'orders':
        return <Orders defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'categories':  
        return <Categories defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'subcategories':
        return <Subcategories defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'blogs':
        return <Blogs defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'banners':
        return <BannersPage defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'popups':
        return <PopupsPage defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'promos':
        return <PromosPage defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'campaigns':
        return <CampaignsPage defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;
      case 'settings':
        return <Settings />;
      case 'ourprofile':
        return <ProfilePage user={user} onProfileUpdated={(updated) => setUser(updated)} onLogout={handleLogout} />;
      case 'admin-management':
        return <AdminManagement currentUser={user} />;
      case 'active-carts':
        return <ActiveCarts currentUser={user} />;
      case 'coupons':
        return <Coupons defaultRole={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'} />;

      default:
        return <div className="text-gray-500 text-sm p-6">Page view invalid.</div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-slate-200">
        <RefreshCw className="animate-spin text-blue-500 mb-4" size={36} />
        <p className="text-sm font-semibold tracking-wider">Loading Solyug Admin System...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={(admin) => { setUser(admin); setIsAuthenticated(true); }} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-800 font-sans relative overflow-x-hidden">
      {/* Backdrop overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          if (window.innerWidth < 1024) {
            setSidebarOpen(false);
          }
        }}
        onClose={() => setSidebarOpen(false)}
        user={user}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={user}
          onLogout={handleLogout}
        />

        <main className="p-4 sm:p-6 space-y-6 overflow-y-auto">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
}
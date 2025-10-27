import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { BarChart3, TrendingUp, AlertTriangle, Map, Home, Search } from 'lucide-react';

const Layout = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/schemes', label: 'Schemes', icon: Search },
    { path: '/economic-impact', label: 'Economic Impact', icon: BarChart3 },
    { path: '/predictive', label: 'Predictive Analytics', icon: TrendingUp },
    { path: '/negative-impact', label: 'Negative Impact', icon: AlertTriangle },
    { path: '/district-map', label: 'District Map', icon: Map },
  ];
  
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(14, 165, 233, 0.15)',
        padding: '24px 0',
        position: 'fixed',
        height: '100vh',
        overflowY: 'auto',
        boxShadow: '4px 0 24px rgba(14, 165, 233, 0.08)'
      }}>
        <div style={{ padding: '0 24px', marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'Space Grotesk, sans-serif'
          }}>GovAnalytics</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '6px' }}>Karnataka Scheme Analysis</p>
        </div>
        
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 24px',
                  margin: '4px 12px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  color: isActive ? '#0ea5e9' : '#475569',
                  background: isActive ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)' : 'transparent',
                  fontWeight: isActive ? '600' : '500',
                  fontSize: '0.95rem',
                  borderLeft: isActive ? '3px solid #0ea5e9' : '3px solid transparent'
                }}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '24px',
          right: '24px',
          padding: '16px',
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
          borderRadius: '12px',
          border: '1px solid rgba(14, 165, 233, 0.2)'
        }}>
          <p style={{ fontSize: '0.8rem', color: '#64748b', textAlign: 'center' }}>
            Made with <span style={{ color: '#0ea5e9' }}>Emergent</span>
          </p>
        </div>
      </aside>
      
      {/* Main content */}
      <main style={{
        marginLeft: '260px',
        flex: 1,
        padding: '32px',
        background: 'linear-gradient(135deg, #e8f4f8 0%, #f0f8ff 50%, #e6f2f5 100%)'
      }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
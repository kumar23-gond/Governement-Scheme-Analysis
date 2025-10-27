import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0ea5e9', '#06b6d4', '#14b8a6', '#10b981', '#22c55e'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load data first time
      if (!dataLoaded) {
        await axios.post(`${API}/load-data`);
        setDataLoaded(true);
      }
      
      // Fetch stats
      const statsRes = await axios.get(`${API}/schemes/stats`);
      setStats(statsRes.data);
      
      // Fetch recent schemes
      const schemesRes = await axios.get(`${API}/schemes?limit=10`);
      setSchemes(schemesRes.data.schemes);
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }
  
  const yearData = schemes.reduce((acc, scheme) => {
    const year = scheme.year;
    const existing = acc.find(item => item.year === year);
    if (existing) {
      existing.expenditure += scheme.expenditure;
      existing.beneficiaries += scheme.beneficiaries || 0;
    } else {
      acc.push({
        year,
        expenditure: scheme.expenditure,
        beneficiaries: scheme.beneficiaries || 0
      });
    }
    return acc;
  }, []).sort((a, b) => a.year - b.year);
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="dashboard-title">
          Government Scheme Analytics
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Karnataka State Welfare Schemes - Comprehensive Analysis</p>
      </div>
      
      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        <div className="stat-card" data-testid="total-schemes-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Target size={24} color="white" />
            </div>
            <div>
              <div className="stat-value">{stats?.total_schemes || 0}</div>
              <div className="stat-label">Total Schemes</div>
            </div>
          </div>
        </div>
        
        <div className="stat-card" data-testid="total-expenditure-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #06b6d4 0%, #14b8a6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <DollarSign size={24} color="white" />
            </div>
            <div>
              <div className="stat-value">₹{(stats?.total_expenditure / 100).toFixed(1)}Cr</div>
              <div className="stat-label">Total Expenditure</div>
            </div>
          </div>
        </div>
        
        <div className="stat-card" data-testid="total-beneficiaries-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #14b8a6 0%, #10b981 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Users size={24} color="white" />
            </div>
            <div>
              <div className="stat-value">{(stats?.total_beneficiaries / 1000).toFixed(0)}K</div>
              <div className="stat-label">Total Beneficiaries</div>
            </div>
          </div>
        </div>
        
        <div className="stat-card" data-testid="avg-efficiency-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #22c55e 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={24} color="white" />
            </div>
            <div>
              <div className="stat-value">{stats?.avg_efficiency?.toFixed(1) || 0}</div>
              <div className="stat-label">Avg Efficiency</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Year-wise Expenditure */}
        <div className="glass-card" style={{ padding: '24px' }} data-testid="expenditure-chart">
          <h3 style={{ marginBottom: '20px', fontSize: '1.25rem' }}>Year-wise Expenditure Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={yearData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(14, 165, 233, 0.1)" />
              <XAxis dataKey="year" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(14, 165, 233, 0.2)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="expenditure" stroke="#0ea5e9" strokeWidth={3} name="Expenditure (Lakhs)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Category Distribution */}
        <div className="glass-card" style={{ padding: '24px' }} data-testid="category-chart">
          <h3 style={{ marginBottom: '20px', fontSize: '1.25rem' }}>Category Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats?.categories || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => entry._id}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {(stats?.categories || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Recent Schemes */}
      <div className="glass-card" style={{ padding: '28px' }} data-testid="recent-schemes">
        <h3 style={{ marginBottom: '20px', fontSize: '1.3rem' }}>Recent Schemes</h3>
        <div style={{ display: 'grid', gap: '16px' }}>
          {schemes.slice(0, 5).map((scheme, idx) => (
            <div
              key={idx}
              data-testid={`scheme-${idx}`}
              style={{
                padding: '20px',
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 100%)',
                borderRadius: '14px',
                border: '1px solid rgba(14, 165, 233, 0.15)',
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 1fr',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#0e7490', marginBottom: '4px' }}>
                  {scheme.name}
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>{scheme.category} • {scheme.year}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '2px' }}>Expenditure</p>
                <p style={{ fontSize: '1.05rem', fontWeight: '600', color: '#0e7490' }}>₹{scheme.expenditure.toFixed(2)}L</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '2px' }}>Beneficiaries</p>
                <p style={{ fontSize: '1.05rem', fontWeight: '600', color: '#0e7490' }}>{scheme.beneficiaries || 'N/A'}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '2px' }}>Efficiency</p>
                <p style={{ fontSize: '1.05rem', fontWeight: '600', color: '#10b981' }}>{scheme.efficiency?.toFixed(1) || 'N/A'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
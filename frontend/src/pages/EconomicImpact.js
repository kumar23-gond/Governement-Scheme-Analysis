import React, { useState } from 'react';
import axios from 'axios';
import { TrendingUp, DollarSign, AlertCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EconomicImpact = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState('2020');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const analyzeImpact = async () => {
    try {
      setLoading(true);
      const request = {
        year: selectedYear !== 'All' ? parseInt(selectedYear) : null,
        category: selectedCategory !== 'All' ? selectedCategory : null
      };
      
      const response = await axios.post(`${API}/analysis/economic`, request);
      setAnalysis(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error analyzing impact:', error);
      setLoading(false);
    }
  };
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="economic-impact-title">
          Economic Impact Evaluation
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Assess fiscal burden, opportunity cost, and macro impact</p>
      </div>
      
      {/* Analysis Controls */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 200px', gap: '16px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#0e7490' }}>Year</label>
            <select
              className="search-input"
              data-testid="year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option value="All">All Years</option>
              <option value="2016">2016</option>
              <option value="2017">2017</option>
              <option value="2018">2018</option>
              <option value="2019">2019</option>
              <option value="2020">2020</option>
              <option value="2021">2021</option>
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#0e7490' }}>Category</label>
            <select
              className="search-input"
              data-testid="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Agriculture">Agriculture</option>
              <option value="Education">Education</option>
              <option value="Fisheries">Fisheries</option>
            </select>
          </div>
          
          <button
            className="btn-primary"
            data-testid="analyze-button"
            onClick={analyzeImpact}
            disabled={loading}
            style={{ height: '48px' }}
          >
            {loading ? 'Analyzing...' : 'Analyze Impact'}
          </button>
        </div>
      </div>
      
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <div className="spinner"></div>
        </div>
      )}
      
      {analysis && !loading && (
        <div className="fade-in">
          {/* Key Metrics */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '32px'
          }}>
            <div className="stat-card" data-testid="fiscal-burden-card">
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
                  <TrendingUp size={24} color="white" />
                </div>
                <div>
                  <div className="stat-value">{analysis.fiscal_burden_ratio?.toFixed(2)}%</div>
                  <div className="stat-label">Fiscal Burden Ratio</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>Scheme cost vs. state GDDP</p>
            </div>
            
            <div className="stat-card" data-testid="opportunity-cost-card">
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
                  <div className="stat-value">₹{(analysis.opportunity_cost / 100).toFixed(1)}Cr</div>
                  <div className="stat-label">Opportunity Cost</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>Alternative investment value</p>
            </div>
            
            <div className="stat-card" data-testid="schemes-analyzed-card">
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
                  <AlertCircle size={24} color="white" />
                </div>
                <div>
                  <div className="stat-value">{analysis.schemes_analyzed}</div>
                  <div className="stat-label">Schemes Analyzed</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>Total beneficiaries: {analysis.total_beneficiaries?.toLocaleString()}</p>
            </div>
          </div>
          
          {/* AI Insights */}
          <div className="glass-card" style={{ padding: '28px' }} data-testid="ai-insights">
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '16px', color: '#0e7490' }}>AI-Powered Insights</h3>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(6, 182, 212, 0.05) 100%)',
              borderRadius: '12px',
              border: '1px solid rgba(14, 165, 233, 0.15)',
              lineHeight: '1.7',
              color: '#334155',
              whiteSpace: 'pre-wrap'
            }}>
              {analysis.ai_insights}
            </div>
          </div>
        </div>
      )}
      
      {!analysis && !loading && (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <AlertCircle size={48} color="#64748b" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>Select filters and click "Analyze Impact" to begin</p>
        </div>
      )}
    </div>
  );
};

export default EconomicImpact;
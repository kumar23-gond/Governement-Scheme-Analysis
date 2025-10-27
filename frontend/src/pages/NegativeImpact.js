import React, { useState } from 'react';
import axios from 'axios';
import { AlertTriangle, TrendingDown, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const NegativeImpact = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const analyzeNegativeImpact = async () => {
    try {
      setLoading(true);
      const request = {
        category: selectedCategory !== 'All' ? selectedCategory : null
      };
      
      const response = await axios.post(`${API}/analysis/negative`, request);
      setAnalysis(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error analyzing negative impact:', error);
      setLoading(false);
    }
  };
  
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#64748b';
    }
  };
  
  const districtData = analysis?.district_expenditure
    ? Object.entries(analysis.district_expenditure).map(([district, expenditure]) => ({
        district,
        expenditure: Math.round(expenditure)
      })).sort((a, b) => b.expenditure - a.expenditure).slice(0, 15)
    : [];
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="negative-impact-title">
          Negative Impact Analysis
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Dependency effects, regional disparity, and fiscal sustainability</p>
      </div>
      
      {/* Analysis Controls */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '16px', alignItems: 'end' }}>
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
            onClick={analyzeNegativeImpact}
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
          {/* Risk Indicators */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '32px'
          }}>
            <div className="stat-card" data-testid="dependency-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <AlertTriangle size={24} color="white" />
                </div>
                <div>
                  <div className="stat-value" style={{ color: '#ef4444' }}>{analysis.dependency_effect?.toFixed(1)}%</div>
                  <div className="stat-label">Dependency Effect</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>Long-term welfare reliance indicator</p>
            </div>
            
            <div className="stat-card" data-testid="disparity-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <TrendingDown size={24} color="white" />
                </div>
                <div>
                  <div className="stat-value" style={{ color: '#f59e0b' }}>{analysis.regional_disparity_coefficient?.toFixed(1)}%</div>
                  <div className="stat-label">Regional Disparity</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>District-level funding inequality</p>
            </div>
            
            <div className="stat-card" data-testid="fund-depletion-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, ${getRiskColor(analysis.fund_depletion_risk)} 0%, ${getRiskColor(analysis.fund_depletion_risk)}dd 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <MapPin size={24} color="white" />
                </div>
                <div>
                  <div className="stat-value" style={{ color: getRiskColor(analysis.fund_depletion_risk) }}>{analysis.fund_depletion_risk}</div>
                  <div className="stat-label">Fund Depletion Risk</div>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>Fiscal sustainability indicator</p>
            </div>
          </div>
          
          {/* Regional Disparity Chart */}
          {districtData.length > 0 && (
            <div className="glass-card" style={{ padding: '28px', marginBottom: '32px' }} data-testid="disparity-chart">
              <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '20px', color: '#0e7490' }}>District-wise Expenditure Disparity</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={districtData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(14, 165, 233, 0.1)" />
                  <XAxis dataKey="district" stroke="#64748b" angle={-45} textAnchor="end" height={120} />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid rgba(14, 165, 233, 0.2)',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="expenditure" fill="#0ea5e9" name="Expenditure (Lakhs)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          
          {/* AI Insights */}
          <div className="glass-card" style={{ padding: '28px' }} data-testid="ai-insights">
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '16px', color: '#0e7490' }}>AI-Powered Risk Assessment</h3>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(249, 115, 22, 0.05) 100%)',
              borderRadius: '12px',
              border: '1px solid rgba(239, 68, 68, 0.15)',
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
          <AlertTriangle size={48} color="#64748b" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>Select category and click "Analyze Impact" to begin risk assessment</p>
        </div>
      )}
    </div>
  );
};

export default NegativeImpact;
import React, { useState } from 'react';
import axios from 'axios';
import { TrendingUp, BarChart3, Activity } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PredictiveAnalytics = () => {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [metric, setMetric] = useState('beneficiaries');
  const [periods, setPeriods] = useState(5);
  const [simulation, setSimulation] = useState(null);
  const [budgetChange, setBudgetChange] = useState(10);
  
  const runPrediction = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${API}/analysis/predict`, {
        metric,
        periods: parseInt(periods)
      });
      setPredictions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error running prediction:', error);
      setLoading(false);
    }
  };
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="predictive-title">
          Predictive Analytics
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Time-series forecasting using Prophet ML model</p>
      </div>
      
      {/* Prediction Controls */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '16px', color: '#0e7490' }}>Forecast Configuration</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 200px', gap: '16px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#0e7490' }}>Metric to Predict</label>
            <select
              className="search-input"
              data-testid="metric-select"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
            >
              <option value="beneficiaries">Beneficiaries</option>
              <option value="expenditure">Expenditure</option>
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#0e7490' }}>Forecast Years</label>
            <input
              type="number"
              className="search-input"
              data-testid="periods-input"
              value={periods}
              onChange={(e) => setPeriods(e.target.value)}
              min="1"
              max="10"
            />
          </div>
          
          <button
            className="btn-primary"
            data-testid="predict-button"
            onClick={runPrediction}
            disabled={loading}
            style={{ height: '48px' }}
          >
            {loading ? 'Forecasting...' : 'Run Forecast'}
          </button>
        </div>
      </div>
      
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <div className="spinner"></div>
        </div>
      )}
      
      {predictions && !loading && (
        <div className="fade-in">
          {/* Forecast Chart */}
          <div className="glass-card" style={{ padding: '28px', marginBottom: '32px' }} data-testid="forecast-chart">
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '20px', color: '#0e7490' }}>
              {metric === 'beneficiaries' ? 'Beneficiaries' : 'Expenditure'} Forecast
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={predictions.predictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(14, 165, 233, 0.1)" />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  tickFormatter={(date) => new Date(date).getFullYear().toString()}
                />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid rgba(14, 165, 233, 0.2)',
                    borderRadius: '8px'
                  }}
                  labelFormatter={(date) => new Date(date).getFullYear()}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="predicted_value"
                  stroke="#0ea5e9"
                  fill="rgba(14, 165, 233, 0.3)"
                  strokeWidth={3}
                  name="Predicted Value"
                />
                <Area
                  type="monotone"
                  dataKey="upper_bound"
                  stroke="#06b6d4"
                  fill="rgba(6, 182, 212, 0.1)"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  name="Upper Bound"
                />
                <Area
                  type="monotone"
                  dataKey="lower_bound"
                  stroke="#14b8a6"
                  fill="rgba(20, 184, 166, 0.1)"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  name="Lower Bound"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          {/* Prediction Table */}
          <div className="glass-card" style={{ padding: '28px' }} data-testid="predictions-table">
            <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '20px', color: '#0e7490' }}>Forecast Details</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.1) 0%, rgba(6, 182, 212, 0.08) 100%)' }}>
                    <th style={{ padding: '14px', textAlign: 'left', fontWeight: '600', color: '#0e7490' }}>Year</th>
                    <th style={{ padding: '14px', textAlign: 'right', fontWeight: '600', color: '#0e7490' }}>Predicted Value</th>
                    <th style={{ padding: '14px', textAlign: 'right', fontWeight: '600', color: '#0e7490' }}>Lower Bound</th>
                    <th style={{ padding: '14px', textAlign: 'right', fontWeight: '600', color: '#0e7490' }}>Upper Bound</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.predictions.map((pred, idx) => (
                    <tr
                      key={idx}
                      data-testid={`prediction-row-${idx}`}
                      style={{
                        background: 'rgba(255, 255, 255, 0.7)',
                        borderRadius: '8px'
                      }}
                    >
                      <td style={{ padding: '14px', fontWeight: '600', color: '#334155' }}>{new Date(pred.date).getFullYear()}</td>
                      <td style={{ padding: '14px', textAlign: 'right', fontWeight: '600', color: '#0ea5e9' }}>
                        {metric === 'expenditure' ? `₹${pred.predicted_value.toLocaleString()}L` : pred.predicted_value.toLocaleString()}
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right', color: '#64748b' }}>
                        {metric === 'expenditure' ? `₹${pred.lower_bound.toLocaleString()}L` : pred.lower_bound.toLocaleString()}
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right', color: '#64748b' }}>
                        {metric === 'expenditure' ? `₹${pred.upper_bound.toLocaleString()}L` : pred.upper_bound.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      
      {!predictions && !loading && (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <Activity size={48} color="#64748b" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>Configure forecast parameters and click "Run Forecast" to begin</p>
        </div>
      )}
    </div>
  );
};

export default PredictiveAnalytics;
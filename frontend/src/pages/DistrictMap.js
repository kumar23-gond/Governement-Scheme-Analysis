import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Users, DollarSign } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DistrictMap = () => {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  
  useEffect(() => {
    loadDistricts();
  }, []);
  
  const loadDistricts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/districts`);
      setDistricts(response.data.districts);
      setLoading(false);
    } catch (error) {
      console.error('Error loading districts:', error);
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
  
  const maxBeneficiaries = Math.max(...districts.map(d => d.total_beneficiaries || 0));
  
  const getHeatColor = (beneficiaries) => {
    const intensity = beneficiaries / maxBeneficiaries;
    if (intensity > 0.7) return '#0ea5e9';
    if (intensity > 0.4) return '#06b6d4';
    if (intensity > 0.2) return '#14b8a6';
    return '#94a3b8';
  };
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="district-map-title">
          District-wise Analysis
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Geographic distribution of schemes and beneficiaries</p>
      </div>
      
      {/* District Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }} data-testid="districts-grid">
        {districts.map((district, idx) => (
          <div
            key={idx}
            data-testid={`district-card-${idx}`}
            className="glass-card"
            style={{
              padding: '24px',
              cursor: 'pointer',
              borderLeft: `4px solid ${getHeatColor(district.total_beneficiaries)}`,
            }}
            onClick={() => setSelectedDistrict(district)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: `linear-gradient(135deg, ${getHeatColor(district.total_beneficiaries)} 0%, ${getHeatColor(district.total_beneficiaries)}dd 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <MapPin size={20} color="white" />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#0e7490' }}>{district.district}</h3>
            </div>
            
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{
                padding: '12px',
                background: 'rgba(14, 165, 233, 0.08)',
                borderRadius: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Users size={16} color="#0ea5e9" />
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Beneficiaries</span>
                </div>
                <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0ea5e9' }}>
                  {district.total_beneficiaries?.toLocaleString() || 'N/A'}
                </p>
              </div>
              
              <div style={{
                padding: '12px',
                background: 'rgba(6, 182, 212, 0.08)',
                borderRadius: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <DollarSign size={16} color="#06b6d4" />
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Expenditure</span>
                </div>
                <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#06b6d4' }}>
                  ₹{(district.total_expenditure || 0).toFixed(1)}L
                </p>
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                marginTop: '8px'
              }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Schemes</p>
                  <p style={{ fontSize: '1rem', fontWeight: '600', color: '#0e7490' }}>{district.scheme_count || 0}</p>
                </div>
                <div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Per Capita</p>
                  <p style={{ fontSize: '1rem', fontWeight: '600', color: '#0e7490' }}>₹{(district.per_capita_income || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Selected District Details Modal */}
      {selectedDistrict && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setSelectedDistrict(null)}
          data-testid="district-modal"
        >
          <div
            className="glass-card"
            style={{ padding: '32px', maxWidth: '600px', width: '90%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0e7490', marginBottom: '24px' }}>
              {selectedDistrict.district}
            </h2>
            
            <div style={{ display: 'grid', gap: '16px' }}>
              <div style={{
                padding: '16px',
                background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.1) 0%, rgba(6, 182, 212, 0.08) 100%)',
                borderRadius: '12px'
              }}>
                <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '4px' }}>Total Beneficiaries</p>
                <p style={{ fontSize: '2rem', fontWeight: '700', color: '#0ea5e9' }}>
                  {selectedDistrict.total_beneficiaries?.toLocaleString() || 'N/A'}
                </p>
              </div>
              
              <div style={{
                padding: '16px',
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(20, 184, 166, 0.08) 100%)',
                borderRadius: '12px'
              }}>
                <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '4px' }}>Total Expenditure</p>
                <p style={{ fontSize: '2rem', fontWeight: '700', color: '#06b6d4' }}>
                  ₹{(selectedDistrict.total_expenditure || 0).toFixed(2)} Lakhs
                </p>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.7)', borderRadius: '10px' }}>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Active Schemes</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: '600', color: '#0e7490' }}>{selectedDistrict.scheme_count || 0}</p>
                </div>
                <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.7)', borderRadius: '10px' }}>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>GDDP</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: '600', color: '#0e7490' }}>₹{((selectedDistrict.gddp || 0) / 100000).toFixed(1)}Cr</p>
                </div>
                <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.7)', borderRadius: '10px' }}>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Per Capita</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: '600', color: '#0e7490' }}>₹{(selectedDistrict.per_capita_income || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <button
              className="btn-primary"
              data-testid="close-modal-button"
              onClick={() => setSelectedDistrict(null)}
              style={{ marginTop: '24px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DistrictMap;
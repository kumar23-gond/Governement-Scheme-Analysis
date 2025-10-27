import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Schemes = () => {
  const [schemes, setSchemes] = useState([]);
  const [filteredSchemes, setFilteredSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [categories, setCategories] = useState([]);
  const [years, setYears] = useState([]);
  
  useEffect(() => {
    loadSchemes();
  }, []);
  
  useEffect(() => {
    filterSchemes();
  }, [searchTerm, selectedCategory, selectedYear, schemes]);
  
  const loadSchemes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/schemes?limit=500`);
      const schemesData = response.data.schemes;
      setSchemes(schemesData);
      setFilteredSchemes(schemesData);
      
      // Extract unique categories and years
      const uniqueCategories = [...new Set(schemesData.map(s => s.category))];
      const uniqueYears = [...new Set(schemesData.map(s => s.year))].sort((a, b) => b - a);
      
      setCategories(uniqueCategories);
      setYears(uniqueYears);
      setLoading(false);
    } catch (error) {
      console.error('Error loading schemes:', error);
      setLoading(false);
    }
  };
  
  const filterSchemes = () => {
    let filtered = schemes;
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(scheme =>
        scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(scheme => scheme.category === selectedCategory);
    }
    
    // Year filter
    if (selectedYear !== 'All') {
      filtered = filtered.filter(scheme => scheme.year === parseInt(selectedYear));
    }
    
    setFilteredSchemes(filtered);
  };
  
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }
  
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '8px' }} data-testid="schemes-title">
          Browse Schemes
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#64748b' }}>Search and explore {schemes.length} government welfare schemes</p>
      </div>
      
      {/* Search and Filters */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search schemes by name or category..."
              className="search-input"
              data-testid="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '48px' }}
            />
          </div>
          
          <div>
            <select
              className="search-input"
              data-testid="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div>
            <select
              className="search-input"
              data-testid="year-filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option value="All">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Filter size={18} color="#64748b" />
          <span style={{ fontSize: '0.95rem', color: '#64748b' }}>Showing {filteredSchemes.length} schemes</span>
        </div>
      </div>
      
      {/* Schemes Grid */}
      <div style={{ display: 'grid', gap: '20px' }} data-testid="schemes-list">
        {filteredSchemes.map((scheme, idx) => (
          <div
            key={idx}
            data-testid={`scheme-card-${idx}`}
            className="glass-card"
            style={{
              padding: '24px',
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
              gap: '20px',
              alignItems: 'center'
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#0e7490', marginBottom: '8px' }}>
                {scheme.name}
              </h3>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <span style={{
                  padding: '4px 12px',
                  background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  color: '#0e7490',
                  fontWeight: '600'
                }}>
                  {scheme.category}
                </span>
                <span style={{
                  padding: '4px 12px',
                  background: 'rgba(100, 116, 139, 0.1)',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  color: '#64748b',
                  fontWeight: '500'
                }}>
                  {scheme.year}
                </span>
              </div>
            </div>
            
            <div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Expenditure</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0e7490' }}>₹{scheme.expenditure.toFixed(2)}L</p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Beneficiaries</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0e7490' }}>
                {scheme.beneficiaries ? scheme.beneficiaries.toLocaleString() : 'N/A'}
              </p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>Efficiency</p>
              <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#10b981' }}>
                {scheme.efficiency ? scheme.efficiency.toFixed(2) : 'N/A'}
              </p>
            </div>
            
            <div>
              <span style={{
                padding: '8px 16px',
                background: scheme.status === 'Active' ? 'linear-gradient(135deg, #10b981 0%, #22c55e 100%)' : 'rgba(100, 116, 139, 0.2)',
                color: scheme.status === 'Active' ? 'white' : '#64748b',
                borderRadius: '10px',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}>
                {scheme.status}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      {filteredSchemes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '1.2rem', color: '#64748b' }}>No schemes found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Schemes;
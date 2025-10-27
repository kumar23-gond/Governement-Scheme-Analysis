import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Schemes from './pages/Schemes';
import EconomicImpact from './pages/EconomicImpact';
import PredictiveAnalytics from './pages/PredictiveAnalytics';
import NegativeImpact from './pages/NegativeImpact';
import DistrictMap from './pages/DistrictMap';
import Layout from './components/Layout';
import './App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="schemes" element={<Schemes />} />
            <Route path="economic-impact" element={<EconomicImpact />} />
            <Route path="predictive" element={<PredictiveAnalytics />} />
            <Route path="negative-impact" element={<NegativeImpact />} />
            <Route path="district-map" element={<DistrictMap />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
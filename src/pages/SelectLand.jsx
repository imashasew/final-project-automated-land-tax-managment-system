// src/pages/SelectLand.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ import useNavigate
import './SelectLand.css';

export default function SelectLand() {
  const navigate = useNavigate(); // ✅ useNavigate hook
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usageFilter, setUsageFilter] = useState('ALL');
  const [currentNic, setCurrentNic] = useState('');
  const [selectedLand, setSelectedLand] = useState(null);

  useEffect(() => {
    const nic = localStorage.getItem('nic');
    setCurrentNic(nic || '');
    if (!nic) {
      navigate('/login');
      return;
    }

    const url = `/api/land-records?nic=${encodeURIComponent(nic)}`;
    fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP ${res.status}: ${text || 'Request failed'}`);
        }
        return res.json();
      })
      .then((data) => {
        setRecords(data.records || []);
        setError("");
      })
      .catch((e) => setError(`Failed to load lands for NIC ${nic}. ${e.message}`))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleSelect = (rec, index) => {
    setSelectedLand(rec.titleNumber);
    // Add a small delay to show the color change before navigation
    setTimeout(() => {
      navigate("/taxamount", {
        state: {
          landId: index + 1,
          info: String(rec.landValue),
          record: rec,
        }
      });
    }, 200);
  };

  const filtered = records.filter(r => usageFilter === 'ALL' ? true : (r.usage === usageFilter));

  return (
    <div className="land-app">
      <header className="land-header">
        PROVINCIAL LAND COMMISSIONAIRE DEPARTMENT
        <div className="land-subheader">(WESTERN PROVINCE) SRI LANKA</div>
      </header>

      <div className="land-box">
        <h2 className="land-title">Select your Land</h2>

        <div style={{ display: 'flex', gap: 8, marginBottom: 12, justifyContent: 'center' }}>
          <button className="land-button" onClick={() => setUsageFilter('ALL')}>All</button>
          <button className="land-button" onClick={() => setUsageFilter('RES')}>Residential</button>
          <button className="land-button" onClick={() => setUsageFilter('COM')}>Commercial</button>
          <button className="land-button" onClick={() => setUsageFilter('AGR')}>Agricultural</button>
        </div>



        {loading ? (
          <p className="land-info">Loading...</p>
        ) : error ? (
          <p className="land-info">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="land-info">No lands found for NIC {currentNic} and type {usageFilter}.</p>
        ) : (
          filtered.map((rec, idx) => (
            <button
              key={rec.titleNumber}
              onClick={() => handleSelect(rec, idx)}
              className={`land-button ${selectedLand === rec.titleNumber ? 'selected' : ''}`}
            >
              {rec.titleNumber} — {rec.location} — {rec.usage} — Rs. {rec.landValue.toLocaleString()}
            </button>
          ))
        )}
         <div className="navigation-buttons">
          <button className="back-btn creative-btn" onClick={() => navigate("/login")}>
           
            <span className="btn-text">Back to Login</span>
          </button>
          <button className="back-btn creative-btn secondary" onClick={() => navigate("/")}>
       
            <span className="btn-text">Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}

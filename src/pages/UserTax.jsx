import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import './TaxAmount.css';

export default function UserTax() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nic = localStorage.getItem('nic');
    if (!nic) { navigate('/login'); return; }
    fetch(`http://localhost:5001/api/tax-calculations?nic=${encodeURIComponent(nic)}`)
      .then(r => r.json())
      .then(d => setItems(d.calculations || []))
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="tax-page">
      <h1 className="tax-title">
        PROVINCIAL LAND COMMISSIONAL DEPARTMENT
        <br />
        <span className="tax-subtitle">(WESTERN PROVINCE) SRI LANKA</span>
      </h1>

      <h2 className="tax-heading">My Recent Tax Calculations</h2>

      <div className="tax-box">
        {loading ? (
          <p className="tax-info">Loading...</p>
        ) : items.length === 0 ? (
          <div>
            <p className="tax-info">No saved calculations yet.</p>
            <Link to="/selectland" className="land-button">Calculate Now</Link>
          </div>
        ) : (
          items.map((it, idx) => (
            <div key={idx} className="calc-card" style={{ marginBottom: 16 }}>
              <div className="calc-row"><span>Title:</span><span>{it.titleNumber}</span></div>
              <div className="calc-row"><span>Tax Year:</span><span>{it.taxYear}</span></div>
              <div className="calc-row"><span>Assessed Value:</span><span>Rs. {it.assessedValue.toLocaleString()}</span></div>
              <div className="calc-row"><span>Zone Rate:</span><span>{(it.zoneRate * 100).toFixed(3)}%</span></div>
              <div className="calc-row"><span>Extent:</span><span>{it.extent} perches</span></div>
              <div className="calc-row"><span>Per Perch Rate:</span><span>Rs. {it.perchRate}</span></div>
              <div className="calc-row"><span>Exemptions:</span><span>Rs. {it.exemptions.toLocaleString()}</span></div>
              <div className="calc-row total"><span>Total Land Tax:</span><span>Rs. {it.calculatedTax.toLocaleString()}</span></div>
            </div>
          ))
        )}
      </div>
    </div>
  );
} 
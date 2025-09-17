// src/components/TaxAmount.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom"; // ✅ To access passed data
import './TaxAmount.css';

export default function TaxAmount() {
  const location = useLocation();
  const navigate = useNavigate();
  const { record } = location.state || {};

  const [taxpayer, setTaxpayer] = useState(null);
  const [latestCalc, setLatestCalc] = useState(null);

  useEffect(() => {
    if (!record) {
      navigate('/selectland');
      return;
    }
    const nic = localStorage.getItem('nic');
    if (!nic) return;
    // Fetch taxpayer profile
    fetch(`/api/taxpayer?nic=${encodeURIComponent(nic)}`)
      .then((r) => r.json())
      .then((d) => setTaxpayer(d.taxpayer || null))
      .catch(() => setTaxpayer(null));
    // Fetch latest official calculation for this specific title
    fetch(`/api/tax-calculations?nic=${encodeURIComponent(nic)}&titleNumber=${encodeURIComponent(record.titleNumber)}`)
      .then((r) => r.json())
      .then((d) => {
        const first = (d.calculations && d.calculations.length > 0) ? d.calculations[0] : null;
        setLatestCalc(first);
      })
      .catch(() => setLatestCalc(null));
  }, [navigate, record]);

  const calculation = useMemo(() => {
    if (!record) return null;
    const landValue = Number(record.landValue) || 0;
    const extent = Number(record.extent) || 0;
    const exemptions = Number(record.exemptions || 0) || 0;
    const zoneRate = Number(record.zoneRate) || 0;
    const perchRate = Number(record.perchRate) || 0;

    const zoneComponent = landValue * zoneRate;
    const extentComponent = extent * perchRate;
    const calculatedTax = Math.max(0, zoneComponent + extentComponent - exemptions);

    return { landValue, extent, exemptions, zoneRate, perchRate, calculatedTax };
  }, [record]);

  if (!record) return null;

  return (
    <div className="tax-page">
      <h1 className="tax-title">
        PROVINCIAL LAND COMMISSIONAL DEPARTMENT
        <br />
        <span className="tax-subtitle">(WESTERN PROVINCE) SRI LANKA</span>
      </h1>

      <h2 className="tax-heading">Your Land Tax</h2>

      <div className="tax-box">
        {taxpayer ? (
          <div className="taxpayer-card">
            <div><strong>Taxpayer:</strong> {taxpayer.name}</div>
            <div><strong>NIC:</strong> {taxpayer.nic}</div>
            <div><strong>Address:</strong> {taxpayer.address}</div>
            <div><strong>Phone:</strong> {taxpayer.phone}</div>
          </div>
        ) : null}

        <div className="calc-card" style={{ marginBottom: 16 }}>
          <div className="calc-row"><span>Title Number:</span><span>{record.titleNumber}</span></div>
          <div className="calc-row"><span>Location:</span><span>{record.location}</span></div>
          {record.usage ? (
            <div className="calc-row"><span>Usage:</span><span>{record.usage}</span></div>
          ) : null}
          <div className="calc-row"><span>Extent:</span><span>{(record.extent ?? 0)} perches</span></div>
          <div className="calc-row"><span>Land Value:</span><span>Rs. {(record.landValue ?? 0).toLocaleString()}</span></div>
          <div className="calc-row"><span>Zone Rate:</span><span>{((record.zoneRate ?? 0) * 100).toFixed(3)}%</span></div>
          <div className="calc-row"><span>Per Perch Rate:</span><span>Rs. {record.perchRate ?? 0}</span></div>
          <div className="calc-row"><span>Exemptions:</span><span>Rs. {(record.exemptions ?? 0).toLocaleString()}</span></div>
        </div>

        {calculation ? (
          <div className="calc-card" style={{ marginBottom: 16 }}>
            <div className="calc-row"><span>Zone Component:</span><span>Rs. {(calculation.landValue * calculation.zoneRate).toLocaleString()}</span></div>
            <div className="calc-row"><span>Extent Component:</span><span>Rs. {(calculation.extent * calculation.perchRate).toLocaleString()}</span></div>
            <div className="calc-row"><span>Exemptions:</span><span>Rs. {calculation.exemptions.toLocaleString()}</span></div>
            <hr />
            <div className="calc-row total"><span>Total Land Tax:</span><span>Rs. {calculation.calculatedTax.toLocaleString()}</span></div>
            <div className="formula">
              Land Tax = (Assessed Value × Zone Rate) + (Land Extent × Perch Rate) - Exemptions
            </div>
          </div>
        ) : null}

        {latestCalc ? (
          <div className="calc-card" style={{ background: '#f8fafc' }}>
            <div className="calc-row"><span>Latest Official Calculation (Admin):</span><span>{new Date(latestCalc.calculatedDate).toLocaleString()}</span></div>
            <div className="calc-row"><span>Assessed Value:</span><span>Rs. {latestCalc.assessedValue.toLocaleString()}</span></div>
            <div className="calc-row"><span>Zone Rate:</span><span>{(latestCalc.zoneRate * 100).toFixed(3)}%</span></div>
            <div className="calc-row"><span>Extent:</span><span>{latestCalc.extent} perches</span></div>
            <div className="calc-row"><span>Per Perch Rate:</span><span>Rs. {latestCalc.perchRate}</span></div>
            <div className="calc-row"><span>Exemptions:</span><span>Rs. {latestCalc.exemptions.toLocaleString()}</span></div>
            <hr />
            <div className="calc-row total"><span>Total:</span><span>Rs. {latestCalc.calculatedTax.toLocaleString()}</span></div>
            <div className="calc-row"><span>Status:</span><span>{latestCalc.status}</span></div>
          </div>
        ) : null}
      </div>
      <div className="navigation-buttons">
        <button className="back-btn creative-btn" onClick={() => navigate("/selectland")}>
      
          <span className="btn-text">Back to Select Land</span>
        </button>
        <button className="back-btn creative-btn secondary" onClick={() => navigate("/")}>
        
          <span className="btn-text">Back to Home</span>
        </button>
      </div>
    </div>
  );
}

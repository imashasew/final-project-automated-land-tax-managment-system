import React, { useState, useEffect } from 'react';
import './Branches.css';

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchBranches = async (query = '') => {
    setLoading(true);
    let url = '/api/branches';
    if (query) url += `?q=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const data = await res.json();
    setBranches(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBranches(search);
    setSelected(null); // clear selection on new search
  };

  const handleSelect = (branch) => {
    setSelected(branch);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelected(null);
  };

  return (
    <div className="branches-page bg-white min-h-screen">
      {/* Branch Details Modal */}
      {showModal && selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <h3 className="modal-title">Branch Details</h3>
            </div>
            
            <div className="modal-body">
              <div className="detail-item">
                <span className="detail-label">Branch Name:</span>
                <span className="detail-value">{selected.name}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">Address:</span>
                <span className="detail-value">{selected.address}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{selected.phone || selected.contact || 'N/A'}</span>
              </div>
              
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{selected.email || 'N/A'}</span>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="modal-button" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="search-bar">
        <div className="search-wrapper">
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Search"
              className="search-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="search-button" type="submit">Search</button>
          </form>
        </div>
      </div>

      <main className="main-content">
        <h2 className="title">BRANCHES</h2>
        {loading ? (
          <div>Loading...</div>
        ) : (
          <div className="branches-list">
            {branches.map((branch, idx) => (
              <div
                key={branch.id}
                className="branch-item"
                onClick={() => handleSelect(branch)}
                style={{ cursor: 'pointer' }}
              >
                <span className="branch-id">{String(branch.id).padStart(2, '0')}.</span>
                <span className="branch-name">{branch.name}</span>
                <span className="branch-address">{branch.address}</span>
                <span className="branch-contact">{branch.phone || branch.contact}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

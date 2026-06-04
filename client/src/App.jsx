import React, { useState, useEffect } from 'react';
import { Plus, Search, SlidersHorizontal, RefreshCw, X, AlertTriangle } from 'lucide-react';
import StatsDashboard from './components/StatsDashboard';
import LeadTable from './components/LeadTable';
import LeadModal from './components/LeadModal';

const API_BASE_URL = 'http://localhost:5050/api/leads';

function App() {
  // Leads & Stats States
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, statusCounts: {}, conversionRate: 0 });
  const [loading, setLoading] = useState(true);
  
  // Pagination & Filter States
  const [pagination, setPagination] = useState({ totalItems: 0, totalPages: 1, currentPage: 1, limit: 10 });
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'DESC'
  });

  // Local Search Input (for debouncing)
  const [localSearch, setLocalSearch] = useState('');

  // Modals States
  const [selectedLead, setSelectedLead] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  // API Errors
  const [apiError, setApiError] = useState(null);

  // Debounce search filter updates
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setFilters((prev) => ({ ...prev, page: 1, search: localSearch }));
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [localSearch]);

  // Fetch leads and stats
  const fetchData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      // 1. Build Query Parameters
      const queryParams = new URLSearchParams();
      queryParams.append('page', filters.page);
      queryParams.append('limit', filters.limit);
      queryParams.append('sortBy', filters.sortBy);
      queryParams.append('sortOrder', filters.sortOrder);
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.status) queryParams.append('status', filters.status);

      // 2. Fetch Leads List
      const leadsRes = await fetch(`${API_BASE_URL}?${queryParams.toString()}`);
      if (!leadsRes.ok) throw new Error('Failed to fetch leads list');
      const leadsJson = await leadsRes.json();
      
      if (leadsJson.success) {
        setLeads(leadsJson.data);
        setPagination(leadsJson.pagination);
      }

      // 3. Fetch Aggregate Dashboard Statistics
      const statsRes = await fetch(`${API_BASE_URL}/stats`);
      if (!statsRes.ok) throw new Error('Failed to fetch statistics');
      const statsJson = await statsRes.json();

      if (statsJson.success) {
        setStats(statsJson.data);
      }
    } catch (err) {
      console.error('API Error:', err);
      setApiError(err.message || 'Connection failed to CRM server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  // Update Filters Handler (merges new settings)
  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // Open form modal for creating a new lead
  const handleOpenAddModal = () => {
    setSelectedLead(null);
    setIsFormOpen(true);
  };

  // Open form modal for editing an existing lead
  const handleOpenEditModal = (lead) => {
    setSelectedLead(lead);
    setIsFormOpen(true);
  };

  // Open deletion confirmation prompt
  const handleOpenDeleteModal = (lead) => {
    setSelectedLead(lead);
    setIsDeleteOpen(true);
  };

  // SUBMIT LEAD (Create or Update)
  const handleFormSubmit = async (formData) => {
    setLoading(true);
    try {
      let response;
      if (selectedLead) {
        // Edit Mode: PUT /api/leads/:id
        const id = selectedLead.id || selectedLead._id;
        response = await fetch(`${API_BASE_URL}/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      } else {
        // Add Mode: POST /api/leads
        response = await fetch(API_BASE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      }

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.errors ? json.errors.join(', ') : 'Failed to save lead');
      }

      setIsFormOpen(false);
      fetchData(); // Reload list and statistics
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // QUICK CHANGE STATUS (Inline Dropdown Update)
  const handleStatusQuickChange = async (id, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.errors ? json.errors.join(', ') : 'Failed to update status');
      }
      
      // Reload stats and current list view
      fetchData();
    } catch (err) {
      alert(`Error updating status: ${err.message}`);
    }
  };

  // CONFIRM DELETE
  const handleConfirmDelete = async () => {
    if (!selectedLead) return;
    setLoading(true);
    try {
      const id = selectedLead.id || selectedLead._id;
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || 'Failed to delete lead');
      }

      setIsDeleteOpen(false);
      setSelectedLead(null);
      fetchData();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* HEADER SECTION */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h1>LeadFlow CRM</h1>
          <p>Streamline your sales pipeline and manage customer relationships efficiently.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-icon" onClick={fetchData} title="Refresh data">
            <RefreshCw size={18} className={loading ? 'spin-anim' : ''} />
            <style>{`
              .spin-anim {
                animation: spin 1s linear infinite;
              }
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </button>
          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            <Plus size={18} /> Add New Lead
          </button>
        </div>
      </header>

      {/* API ERROR BAR */}
      {apiError && (
        <div className="error-banner" style={{ marginBottom: '2rem', padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <AlertTriangle size={24} />
          <div>
            <strong>Database Connection Warning:</strong> {apiError}
            <br />
            <span style={{ fontSize: '0.8rem' }}>Check if the backend server is running on `http://localhost:5050`</span>
          </div>
        </div>
      )}

      {/* METRICS DASHBOARD */}
      <StatsDashboard stats={stats} />

      {/* FILTER & CONTROL PANEL */}
      <div className="glass-panel control-bar">
        {/* Search */}
        <div className="search-box">
          <Search className="search-icon" />
          <input
            id="crm-search-input"
            type="text"
            className="form-control"
            placeholder="Search by name, email, or company..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="filter-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Filters:</span>
          </div>
          
          {/* Status Filter */}
          <select
            id="crm-status-filter"
            className="form-control"
            style={{ width: '160px', padding: '0.5rem 2rem 0.5rem 1rem' }}
            value={filters.status}
            onChange={(e) => handleFilterChange({ status: e.target.value, page: 1 })}
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
          </select>

          {/* Limit Selector */}
          <select
            id="crm-limit-selector"
            className="form-control"
            style={{ width: '90px', padding: '0.5rem 2rem 0.5rem 1rem' }}
            value={filters.limit}
            onChange={(e) => handleFilterChange({ limit: parseInt(e.target.value, 10), page: 1 })}
          >
            <option value="5">5 / pg</option>
            <option value="10">10 / pg</option>
            <option value="25">25 / pg</option>
            <option value="50">50 / pg</option>
          </select>
        </div>
      </div>

      {/* LEADS LIST / TABLE VIEW */}
      <LeadTable
        leads={leads}
        pagination={pagination}
        filters={filters}
        onFilterChange={handleFilterChange}
        onEditLead={handleOpenEditModal}
        onDeleteLead={handleOpenDeleteModal}
        onStatusChange={handleStatusQuickChange}
        loading={loading && leads.length === 0}
      />

      {/* LEAD CREATION / EDITING FORM MODAL */}
      <LeadModal
        lead={selectedLead}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      {isDeleteOpen && selectedLead && (
        <div className="modal-overlay" onClick={() => setIsDeleteOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ color: 'var(--status-lost-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} /> Confirm Deletion
              </h2>
              <button className="close-btn" onClick={() => setIsDeleteOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete lead for <strong>{selectedLead.name}</strong> ({selectedLead.company})?</p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--status-lost-text)' }}>
                This operation is permanent and cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                Delete Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

import React from 'react';
import { Pencil, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

function LeadTable({
  leads,
  pagination,
  filters,
  onFilterChange,
  onEditLead,
  onDeleteLead,
  onStatusChange,
  loading
}) {
  const { totalItems = 0, totalPages = 1, currentPage = 1 } = pagination || {};
  const { sortBy, sortOrder } = filters || {};

  const handleSort = (field) => {
    const isCurrentField = sortBy === field;
    const newOrder = isCurrentField && sortOrder === 'DESC' ? 'ASC' : 'DESC';
    onFilterChange({ sortBy: field, sortOrder: newOrder, page: 1 });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      onFilterChange({ page: newPage });
    }
  };

  const getSortIcon = (field) => {
    return <ArrowUpDown size={14} style={{ marginLeft: '6px', opacity: sortBy === field ? 1 : 0.4 }} />;
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'New': return 'badge-new';
      case 'Contacted': return 'badge-contacted';
      case 'Qualified': return 'badge-qualified';
      case 'Converted': return 'badge-converted';
      case 'Lost': return 'badge-lost';
      default: return 'badge-new';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Generate pagination buttons array
  const renderPageButtons = () => {
    const buttons = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          className={`pagination-btn ${currentPage === i ? 'active' : ''}`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  return (
    <div className="glass-panel table-container">
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div className="spinner" style={{
            border: '3px solid rgba(255,255,255,0.05)',
            borderTop: '3px solid var(--brand-primary)',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <p>Syncing CRM data...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : leads.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Inbox size={48} />
          </div>
          <h3>No leads found</h3>
          <p style={{ marginTop: '0.5rem' }}>
            Try adjusting your search filters or click "Add New Lead" to get started.
          </p>
        </div>
      ) : (
        <>
          <table className="crm-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>Name {getSortIcon('name')}</th>
                <th onClick={() => handleSort('company')}>Company {getSortIcon('company')}</th>
                <th>Phone Number</th>
                <th onClick={() => handleSort('status')}>Lead Status {getSortIcon('status')}</th>
                <th onClick={() => handleSort('createdAt')}>Created Date {getSortIcon('createdAt')}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id || lead._id}>
                  <td data-label="Name">
                    <div className="lead-name-cell">{lead.name}</div>
                    <div className="lead-email-cell">{lead.email}</div>
                  </td>
                  <td data-label="Company">
                    <span style={{ fontWeight: '500' }}>{lead.company}</span>
                  </td>
                  <td data-label="Phone Number">
                    <span style={{ fontSize: '0.9rem' }}>{lead.phone}</span>
                  </td>
                  <td data-label="Status">
                    <select
                      value={lead.status}
                      onChange={(e) => onStatusChange(lead.id || lead._id, e.target.value)}
                      className={`badge ${getStatusBadgeClass(lead.status)}`}
                      style={{
                        border: 'none',
                        outline: 'none',
                        cursor: 'pointer',
                        paddingRight: '1.25rem',
                        fontSize: '0.8rem',
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23ffffff\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2.5\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 0.35rem center',
                        backgroundSize: '0.7rem',
                        appearance: 'none',
                        fontWeight: '700'
                      }}
                    >
                      <option value="New" style={{ color: 'var(--text-dark)', background: '#fff' }}>New</option>
                      <option value="Contacted" style={{ color: 'var(--text-dark)', background: '#fff' }}>Contacted</option>
                      <option value="Qualified" style={{ color: 'var(--text-dark)', background: '#fff' }}>Qualified</option>
                      <option value="Converted" style={{ color: 'var(--text-dark)', background: '#fff' }}>Converted</option>
                      <option value="Lost" style={{ color: 'var(--text-dark)', background: '#fff' }}>Lost</option>
                    </select>
                  </td>
                  <td data-label="Created Date">
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      {formatDate(lead.createdAt)}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button
                        className="btn-icon"
                        title="Edit Lead"
                        onClick={() => onEditLead(lead)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn-icon btn-icon-danger"
                        title="Delete Lead"
                        onClick={() => onDeleteLead(lead)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Showing page <b>{currentPage}</b> of <b>{totalPages}</b> (Total {totalItems} leads)
              </div>
              <div className="pagination-buttons">
                <button
                  className="pagination-btn"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  title="Previous Page"
                >
                  <ChevronLeft size={16} />
                </button>
                {renderPageButtons()}
                <button
                  className="pagination-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  title="Next Page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default LeadTable;

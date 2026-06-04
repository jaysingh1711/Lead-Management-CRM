import React from 'react';
import { Users, PhoneCall, CheckCircle2, TrendingUp } from 'lucide-react';

function StatsDashboard({ stats }) {
  const { total = 0, statusCounts = {}, conversionRate = 0 } = stats || {};

  const activeCount = 
    (statusCounts.New || 0) + 
    (statusCounts.Contacted || 0) + 
    (statusCounts.Qualified || 0);

  const convertedCount = statusCounts.Converted || 0;

  return (
    <div className="stats-grid">
      {/* CARD 1: Total Leads */}
      <div className="glass-panel stat-card">
        <div className="stat-header">
          <span className="stat-title">Total Leads</span>
          <div className="stat-icon-wrapper" style={{ color: 'var(--brand-primary)' }}>
            <Users size={20} />
          </div>
        </div>
        <span className="stat-value">{total}</span>
        <span className="stat-desc" style={{ color: 'var(--text-muted)' }}>
          Database entries in pipeline
        </span>
      </div>

      {/* CARD 2: Active Pipeline */}
      <div className="glass-panel stat-card">
        <div className="stat-header">
          <span className="stat-title">Active Pipeline</span>
          <div className="stat-icon-wrapper" style={{ color: 'var(--status-contacted-text)' }}>
            <PhoneCall size={20} />
          </div>
        </div>
        <span className="stat-value">{activeCount}</span>
        <span className="stat-desc" style={{ color: 'var(--text-muted)' }}>
          {statusCounts.New || 0} New, {statusCounts.Contacted || 0} Contacted, {statusCounts.Qualified || 0} Qualified
        </span>
      </div>

      {/* CARD 3: Converted */}
      <div className="glass-panel stat-card">
        <div className="stat-header">
          <span className="stat-title">Converted Leads</span>
          <div className="stat-icon-wrapper" style={{ color: 'var(--status-converted-text)' }}>
            <CheckCircle2 size={20} />
          </div>
        </div>
        <span className="stat-value">{convertedCount}</span>
        <span className="stat-desc" style={{ color: 'var(--text-muted)' }}>
          Successfully closed customers
        </span>
      </div>

      {/* CARD 4: Conversion Rate */}
      <div className="glass-panel stat-card">
        <div className="stat-header">
          <span className="stat-title">Conversion Rate</span>
          <div className="stat-icon-wrapper" style={{ color: 'var(--brand-secondary)' }}>
            <TrendingUp size={20} />
          </div>
        </div>
        <span className="stat-value">{conversionRate}%</span>
        <span className="stat-desc" style={{ width: '100%' }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '9999px',
            height: '6px',
            width: '100%',
            marginTop: '0.5rem',
            overflow: 'hidden'
          }}>
            <div style={{
              background: 'var(--brand-gradient)',
              height: '100%',
              width: `${Math.min(conversionRate, 100)}%`,
              borderRadius: '9999px',
              transition: 'var(--transition-smooth)'
            }}></div>
          </div>
        </span>
      </div>
    </div>
  );
}

export default StatsDashboard;

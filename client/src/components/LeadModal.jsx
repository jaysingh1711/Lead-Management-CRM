import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';

const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

function LeadModal({ lead, isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    notes: ''
  });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        status: lead.status || 'New',
        notes: lead.notes || ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        status: 'New',
        notes: ''
      });
    }
    setErrors([]);
  }, [lead, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const tempErrors = [];
    
    if (!formData.name.trim()) {
      tempErrors.push('Name is required');
    }
    
    if (!formData.email.trim()) {
      tempErrors.push('Email is required');
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      tempErrors.push('Please enter a valid email address');
    }
    
    if (!formData.phone.trim()) {
      tempErrors.push('Phone number is required');
    }
    
    if (!formData.company.trim()) {
      tempErrors.push('Company name is required');
    }

    setErrors(tempErrors);
    return tempErrors.length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const isEditMode = !!lead;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div className="modal-header">
          <h2>{isEditMode ? 'Edit Lead Details' : 'Add New Customer Lead'}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.length > 0 && (
              <div className="error-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' }}>
                  <AlertCircle size={16} />
                  <span>Validation Errors</span>
                </div>
                <ul>
                  {errors.map((err, index) => (
                    <li key={index}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="modal-lead-name">Full Name *</label>
              <input
                id="modal-lead-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g. John Doe"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="modal-lead-email">Email Address *</label>
                <input
                  id="modal-lead-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. john@company.com"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="modal-lead-phone">Phone Number *</label>
                <input
                  id="modal-lead-phone"
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. +1 555-0199"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="modal-lead-company">Company Name *</label>
                <input
                  id="modal-lead-company"
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. Acme Industries"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="modal-lead-status">Lead Status *</label>
                <select
                  id="modal-lead-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Converted">Converted</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="modal-lead-notes">Interaction Notes</label>
              <textarea
                id="modal-lead-notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="form-control"
                placeholder="Details of client interactions, follow-up timelines, budget specifications..."
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditMode ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default LeadModal;

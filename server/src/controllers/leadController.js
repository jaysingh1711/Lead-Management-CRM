const { getRepository } = require('../repositories/leadRepository');

// Email regex helper
const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

/**
 * Helper to validate lead data
 */
function validateLeadData(data, isUpdate = false) {
  const errors = [];
  const { name, email, phone, company, status } = data;

  if (!isUpdate || name !== undefined) {
    if (!name || name.trim() === '') {
      errors.push('Name is required');
    }
  }

  if (!isUpdate || email !== undefined) {
    if (!email || email.trim() === '') {
      errors.push('Email is required');
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push('Please provide a valid email address');
    }
  }

  if (!isUpdate || phone !== undefined) {
    if (!phone || phone.trim() === '') {
      errors.push('Phone number is required');
    }
  }

  if (!isUpdate || company !== undefined) {
    if (!company || company.trim() === '') {
      errors.push('Company name is required');
    }
  }

  if (status !== undefined) {
    const validStatuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
    if (!validStatuses.includes(status)) {
      errors.push(`Status must be one of: ${validStatuses.join(', ')}`);
    }
  }

  return errors;
}

// CREATE LEAD
async function createLead(req, res, next) {
  try {
    const errors = validateLeadData(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const repository = getRepository();
    const lead = await repository.create(req.body);
    res.status(201).json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
}

// GET ALL LEADS (Paginated, Searchable, Sortable, Filterable)
async function getAllLeads(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search || '';
    const status = req.query.status || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder || 'DESC';

    // Protect against SQL injection / invalid sorting fields
    const allowedSortFields = ['id', 'name', 'email', 'phone', 'company', 'status', 'createdAt'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const repository = getRepository();
    const { leads, totalCount } = await repository.findAll({
      search,
      status,
      sortBy: safeSortBy,
      sortOrder: safeSortOrder,
      page,
      limit
    });

    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      success: true,
      pagination: {
        totalItems: totalCount,
        totalPages,
        currentPage: page,
        limit
      },
      data: leads
    });
  } catch (error) {
    next(error);
  }
}

// GET LEAD STATS
async function getLeadStats(req, res, next) {
  try {
    const repository = getRepository();
    const { total, statusCounts } = await repository.getStats();

    // Compute conversion rate (Converted / Total)
    const convertedCount = statusCounts.Converted || 0;
    const conversionRate = total > 0 ? parseFloat(((convertedCount / total) * 100).toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        statusCounts,
        conversionRate
      }
    });
  } catch (error) {
    next(error);
  }
}

// UPDATE LEAD
async function updateLead(req, res, next) {
  try {
    const { id } = req.params;
    const errors = validateLeadData(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const repository = getRepository();
    const updatedLead = await repository.update(id, req.body);

    if (!updatedLead) {
      return res.status(404).json({ success: false, message: `Lead with ID ${id} not found` });
    }

    res.status(200).json({ success: true, data: updatedLead });
  } catch (error) {
    next(error);
  }
}

// DELETE LEAD
async function deleteLead(req, res, next) {
  try {
    const { id } = req.params;
    const repository = getRepository();
    const deletedLead = await repository.delete(id);

    if (!deletedLead) {
      return res.status(404).json({ success: false, message: `Lead with ID ${id} not found` });
    }

    res.status(200).json({ success: true, message: 'Lead deleted successfully', data: deletedLead });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createLead,
  getAllLeads,
  getLeadStats,
  updateLead,
  deleteLead
};

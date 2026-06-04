const { MongoLead, defineSqliteLead } = require('../models/lead.model');
const { Op } = require('sequelize');

let activeRepository = null;

class MongoLeadRepository {
  async create(data) {
    return await MongoLead.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      status: data.status || 'New',
      notes: data.notes || '',
      createdAt: data.createdAt || new Date()
    });
  }

  async findById(id) {
    return await MongoLead.findById(id);
  }

  async update(id, data) {
    return await MongoLead.findByIdAndUpdate(
      id,
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        status: data.status,
        notes: data.notes
      },
      { new: true, runValidators: true }
    );
  }

  async delete(id) {
    return await MongoLead.findByIdAndDelete(id);
  }

  async findAll({ search, status, sortBy, sortOrder, page, limit }) {
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const sort = {};
    const sortField = sortBy || 'createdAt';
    sort[sortField] = sortOrder === 'ASC' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [leads, totalCount] = await Promise.all([
      MongoLead.find(filter).sort(sort).skip(skip).limit(limit),
      MongoLead.countDocuments(filter)
    ]);

    return { leads, totalCount };
  }

  async getStats() {
    const counts = await MongoLead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const stats = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0
    };

    let total = 0;
    counts.forEach(c => {
      if (stats[c._id] !== undefined) {
        stats[c._id] = c.count;
        total += c.count;
      }
    });

    return { total, statusCounts: stats };
  }
}

class SqliteLeadRepository {
  constructor(sequelizeInstance) {
    this.LeadModel = defineSqliteLead(sequelizeInstance);
    // Synchronize SQLite DB model automatically
    this.syncPromise = this.LeadModel.sync();
  }

  async create(data) {
    await this.syncPromise;
    return await this.LeadModel.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      status: data.status || 'New',
      notes: data.notes || '',
      createdAt: data.createdAt || new Date()
    });
  }

  async findById(id) {
    await this.syncPromise;
    return await this.LeadModel.findByPk(id);
  }

  async update(id, data) {
    await this.syncPromise;
    const lead = await this.LeadModel.findByPk(id);
    if (!lead) return null;
    return await lead.update({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      status: data.status,
      notes: data.notes
    });
  }

  async delete(id) {
    await this.syncPromise;
    const lead = await this.LeadModel.findByPk(id);
    if (!lead) return null;
    await lead.destroy();
    return lead;
  }

  async findAll({ search, status, sortBy, sortOrder, page, limit }) {
    await this.syncPromise;
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } }
      ];
    }

    const sortField = sortBy || 'createdAt';
    const order = [[sortField, sortOrder || 'DESC']];
    const offset = (page - 1) * limit;

    const { rows: leads, count: totalCount } = await this.LeadModel.findAndCountAll({
      where,
      order,
      limit,
      offset
    });

    return { leads, totalCount };
  }

  async getStats() {
    await this.syncPromise;
    const results = await this.LeadModel.findAll({
      attributes: [
        'status',
        [this.LeadModel.sequelize.fn('COUNT', this.LeadModel.sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const stats = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0
    };

    let total = 0;
    results.forEach(r => {
      if (stats[r.status] !== undefined) {
        const count = parseInt(r.count, 10);
        stats[r.status] = count;
        total += count;
      }
    });

    return { total, statusCounts: stats };
  }
}

function initRepository(dbType, sequelizeInstance) {
  if (dbType === 'mongodb') {
    activeRepository = new MongoLeadRepository();
  } else {
    activeRepository = new SqliteLeadRepository(sequelizeInstance);
  }
  return activeRepository;
}

function getRepository() {
  if (!activeRepository) {
    throw new Error('Repository is not initialized. Call initRepository first.');
  }
  return activeRepository;
}

module.exports = {
  initRepository,
  getRepository
};

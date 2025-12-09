const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class Application {
  static getCollection() {
    return getDB().collection('applications');
  }

  static async create(applicationData) {
    const application = {
      ...applicationData,
      status: 'not_contacted',
      source: 'telegram_bot',
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await this.getCollection().insertOne(application);
    return { ...application, _id: result.insertedId };
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error('Noto\'g\'ri ID format');
    }
    return await this.getCollection().findOne({ _id: new ObjectId(id) });
  }

  static async findWithFilters(filters = {}, options = {}) {
    const query = this.buildQuery(filters);
    const { page = 1, limit = 20, sort = { createdAt: -1 } } = options;
    
    const skip = (page - 1) * limit;
    
    const [documents, total] = await Promise.all([
      this.getCollection()
        .find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .toArray(),
      this.getCollection().countDocuments(query)
    ]);

    return {
      documents,
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    };
  }

  static async getStats(filters = {}) {
    const query = this.buildQuery(filters);
    
    const pipeline = [
      { $match: query },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          contacted: {
            $sum: { $cond: [{ $eq: ['$status', 'contacted'] }, 1, 0] }
          },
          notContacted: {
            $sum: { $cond: [{ $eq: ['$status', 'not_contacted'] }, 1, 0] }
          }
        }
      }
    ];

    const result = await this.getCollection().aggregate(pipeline).toArray();
    
    if (result.length === 0) {
      return { total: 0, contacted: 0, notContacted: 0 };
    }

    return result[0];
  }

  static buildQuery(filters) {
    const query = {};

    if (filters.fromDate || filters.toDate) {
      query.createdAt = {};
      if (filters.fromDate) {
        query.createdAt.$gte = new Date(filters.fromDate);
      }
      if (filters.toDate) {
        query.createdAt.$lte = new Date(filters.toDate);
      }
    }

    if (filters.district) {
      query.district = filters.district;
    }

    if (filters.school) {
      query.school = { $regex: filters.school, $options: 'i' };
    }

    if (filters.course) {
      query.course = filters.course;
    }

    if (filters.grade) {
      query.grade = filters.grade;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.q) {
      query.$or = [
        { fullName: { $regex: filters.q, $options: 'i' } },
        { phone: { $regex: filters.q, $options: 'i' } },
        { additionalPhone: { $regex: filters.q, $options: 'i' } }
      ];
    }

    return query;
  }

  static async updateById(id, updateData) {
    if (!ObjectId.isValid(id)) {
      throw new Error('Noto\'g\'ri ID format');
    }

    const update = {
      ...updateData,
      updatedAt: new Date()
    };

    const result = await this.getCollection().updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      throw new Error('Ariza topilmadi');
    }

    return await this.findById(id);
  }

  static async deleteById(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error('Noto\'g\'ri ID format');
    }

    const result = await this.getCollection().deleteOne({ 
      _id: new ObjectId(id) 
    });

    if (result.deletedCount === 0) {
      throw new Error('Ariza topilmadi');
    }

    return { success: true };
  }

  static async getDistinctValues(field) {
    return await this.getCollection().distinct(field);
  }
}

module.exports = Application;
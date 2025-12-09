const { MongoClient } = require('mongodb');

let client;
let db;

const connectDB = async () => {
  try {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db('sarget_it');
    
    // Create indexes
    await createIndexes();
    
    return db;
  } catch (error) {
    console.error('MongoDB ga ulanishda xato:', error);
    throw error;
  }
};

const createIndexes = async () => {
  try {
    const applicationsCollection = db.collection('applications');
    
    // Create indexes for common queries
    await applicationsCollection.createIndex({ createdAt: -1 });
    await applicationsCollection.createIndex({ district: 1 });
    await applicationsCollection.createIndex({ school: 1 });
    await applicationsCollection.createIndex({ course: 1 });
    await applicationsCollection.createIndex({ grade: 1 });
    await applicationsCollection.createIndex({ status: 1 });
    await applicationsCollection.createIndex({ phone: 1 });
    
    // Compound indexes for common filter combinations
    await applicationsCollection.createIndex({ 
      status: 1, 
      district: 1, 
      createdAt: -1 
    });
    
    await applicationsCollection.createIndex({ 
      course: 1, 
      grade: 1, 
      createdAt: -1 
    });
    
    // Drop existing text index if it exists
    try {
      await applicationsCollection.dropIndex('fullName_text_phone_text_school_text');
    } catch (error) {
      // Index might not exist, ignore error
    }
    
    // Text index for search
    await applicationsCollection.createIndex({
      fullName: 'text',
      phone: 'text',
      additionalPhone: 'text',
      school: 'text'
    });
    
    console.log('MongoDB indexes yaratildi');
  } catch (error) {
    console.error('Indexes yaratishda xato:', error);
  }
};

const getDB = () => {
  if (!db) {
    throw new Error('Database ulanmagan');
  }
  return db;
};

const closeDB = async () => {
  if (client) {
    await client.close();
  }
};

module.exports = {
  connectDB,
  getDB,
  closeDB
};
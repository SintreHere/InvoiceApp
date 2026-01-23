const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    console.log(`📍 URI: ${process.env.MONGODB_URI.split('@')[0]}@***`);
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
      retryWrites: true,
      w: 'majority'
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📚 Database: ${conn.connection.name}`);
    
    // Enable transaction support for production
    if (process.env.NODE_ENV === 'production') {
      mongoose.set('transactionAsyncLocalStorage', true);
      console.log('🔒 Transaction support enabled');
    }

    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('💡 Troubleshooting tips:');
    console.error('   - Ensure MongoDB is running');
    console.error('   - Check MONGODB_URI in .env file');
    console.error('   - Verify username and password');
    console.error('   - Check network connectivity');
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB Disconnected');
  } catch (error) {
    console.error('❌ Error disconnecting:', error.message);
    process.exit(1);
  }
};

module.exports = { connectDB, disconnectDB };

const mongoose = require('mongoose');

/**
 * MongoDB Database Connection
 * Connects to MongoDB Atlas using environment variable
 */
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            console.warn('⚠️  MONGODB_URI not found in environment variables');
            console.warn('   Database features will be disabled');
            console.warn('   Add MONGODB_URI to .env file to enable MongoDB');
            return false;
        }

        await mongoose.connect(mongoURI);


        console.log('✓ MongoDB connected successfully');
        console.log(`  Database: ${mongoose.connection.name}`);
        return true;
    } catch (error) {
        console.error('✗ MongoDB connection error:', error.message);
        console.warn('  Database features will be disabled');
        return false;
    }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
    console.error('MongoDB error:', err.message);
});

module.exports = connectDB;

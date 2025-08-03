import db from './models/index.js';

// Monitor database connection pool status
const monitorDatabase = () => {
  const pool = db.sequelize.connectionManager.pool;
  
  console.log('\n📊 Database Connection Pool Status:');
  console.log('====================================');
  console.log(`Total connections: ${pool.size}`);
  console.log(`Available connections: ${pool.available}`);
  console.log(`Pending connections: ${pool.pending}`);
  console.log(`Borrowed connections: ${pool.borrowed}`);
  console.log(`Max connections: ${pool.config.max}`);
  console.log(`Min connections: ${pool.config.min}`);
  console.log('====================================\n');
};

// Monitor memory usage
const monitorMemory = () => {
  const memUsage = process.memoryUsage();
  
  console.log('🧠 Memory Usage:');
  console.log('================');
  console.log(`RSS: ${Math.round(memUsage.rss / 1024 / 1024)} MB`);
  console.log(`Heap Total: ${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`);
  console.log(`Heap Used: ${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`);
  console.log(`External: ${Math.round(memUsage.external / 1024 / 1024)} MB`);
  console.log('================\n');
};

// Health check function
const healthCheck = async () => {
  try {
    await db.sequelize.authenticate();
    console.log('✅ Database connection: OK');
    return true;
  } catch (error) {
    console.log('❌ Database connection: FAILED');
    console.log('Error:', error.message);
    return false;
  }
};

// Run monitoring
const runMonitoring = async () => {
  console.log(`\n🕐 ${new Date().toISOString()}`);
  console.log('====================================');
  
  const isHealthy = await healthCheck();
  if (isHealthy) {
    monitorDatabase();
    monitorMemory();
  }
  
  console.log('====================================\n');
};

// Run monitoring every 30 seconds
setInterval(runMonitoring, 30000);

// Initial run
runMonitoring();

console.log('🔍 Database monitoring started. Press Ctrl+C to stop.');

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping database monitoring...');
  await db.sequelize.close();
  process.exit(0);
}); 
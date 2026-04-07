const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('🔗 Testing TiDB Connection...');
    console.log('Database URL:', process.env.DATABASE_URL.replace(/:[^:]*@/, ':****@'));
    
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    console.log('✅ Connection successful!');
    
    // Check if players table exists
    const [tables] = await connection.execute(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'players'"
    );
    
    if (tables.length === 0) {
      console.log('📝 Creating players table...');
      await connection.execute(`
        CREATE TABLE players (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          country VARCHAR(255),
          scores VARCHAR(255),
          coins VARCHAR(255),
          characters VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Players table created successfully!');
    } else {
      console.log('✅ Players table already exists!');
      
      // Check table structure
      const [columns] = await connection.execute(
        "DESCRIBE players"
      );
      console.log('\n📊 Table Structure:');
      columns.forEach(col => {
        console.log(`  - ${col.Field}: ${col.Type}`);
      });
    }
    
    // Test query
    console.log('\n🧪 Testing a sample query...');
    const [result] = await connection.execute(
      'SELECT COUNT(*) as player_count FROM players'
    );
    console.log(`✅ Current player count: ${result[0].player_count}`);
    
    await connection.end();
    console.log('\n✨ All tests passed! Database is ready for deployment.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testConnection();

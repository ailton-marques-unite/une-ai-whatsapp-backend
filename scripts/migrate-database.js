const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class DatabaseMigrator {
  constructor() {
    this.pool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432'),
      database: process.env.POSTGRES_DB || 'une_ai_whatsapp',
      user: process.env.POSTGRES_USER || 'une_ai_user',
      password: process.env.POSTGRES_PASSWORD || 'une_ai_p@ssw0rd',
    });
  }

  async migrate() {
    console.log('🚀 Starting database migration...');
    
    try {
      // Run initialization script
      await this.runInitScript();
      
      // Run table creation script
      await this.runTableCreationScript();
      
      console.log('✅ Database migration completed successfully!');
    } catch (error) {
      console.error('❌ Database migration failed:', error);
      throw error;
    } finally {
      await this.pool.end();
    }
  }

  async runInitScript() {
    console.log('🔧 Running database initialization...');
    const initScript = path.join(__dirname, '../database/init/01-init-database.sql');
    const sql = fs.readFileSync(initScript, 'utf8');
    
    await this.pool.query(sql);
    console.log('✅ Database initialization completed');
  }

  async runTableCreationScript() {
    console.log('📋 Creating database tables...');
    
    const tableScript = path.join(__dirname, '../database/init/02-create-tables.sql');
    const sql = fs.readFileSync(tableScript, 'utf8');
    
    await this.pool.query(sql);
    console.log('✅ Database tables created');
  }
}

// Run migration if called directly
if (require.main === module) {
  const migrator = new DatabaseMigrator();
  migrator.migrate()
    .then(() => {
      console.log('🎉 Database migration completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Database migration failed:', error);
      process.exit(1);
    });
}

module.exports = DatabaseMigrator;

const { Pool } = require('pg');
require('dotenv').config();

class MigrationVerifier {
  constructor() {
    this.pool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432'),
      database: process.env.POSTGRES_DB || 'une_ai_whatsapp',
      user: process.env.POSTGRES_USER || 'une_ai_user',
      password: process.env.POSTGRES_PASSWORD || 'une_ai_p@ssw0rd',
    });
  }

  async verifyMigration() {
    console.log('🔍 Verifying migration from Supabase to PostgreSQL...');
    
    try {
      // Check database connection
      await this.checkConnection();
      
      // Check tables exist
      await this.checkTables();
      
      // Check data integrity
      await this.checkDataIntegrity();
      
      // Check indexes
      await this.checkIndexes();
      
      console.log('✅ Migration verification completed successfully!');
    } catch (error) {
      console.error('❌ Migration verification failed:', error);
      throw error;
    } finally {
      await this.pool.end();
    }
  }

  async checkConnection() {
    console.log('🔌 Checking database connection...');
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT NOW()');
      console.log(`✅ Database connected: ${result.rows[0].now}`);
    } finally {
      client.release();
    }
  }

  async checkTables() {
    console.log('📋 Checking required tables...');
    
    const requiredTables = [
      'organizations',
      'recruitment.leads',
      'whatsapp_instances',
      'whatsapp_contacts',
      'whatsapp_messages',
      'sentiment_analyses',
      'conversation_message_counters',
      'recruitment.lead_analysis_history',
      'voice_calls',
      'ai_insights'
    ];

    for (const table of requiredTables) {
      const result = await this.pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = $1 AND table_name = $2
        )
      `, [table.includes('.') ? table.split('.')[0] : 'public', table.includes('.') ? table.split('.')[1] : table]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Table ${table} exists`);
      } else {
        throw new Error(`❌ Table ${table} does not exist`);
      }
    }
  }

  async checkDataIntegrity() {
    console.log('🔍 Checking data integrity...');
    
    // Check organizations
    const orgCount = await this.pool.query('SELECT COUNT(*) FROM organizations');
    console.log(`📊 Organizations: ${orgCount.rows[0].count}`);
    
    // Check leads
    const leadsCount = await this.pool.query('SELECT COUNT(*) FROM recruitment.leads');
    console.log(`👥 Leads: ${leadsCount.rows[0].count}`);
    
    // Check WhatsApp data
    const instancesCount = await this.pool.query('SELECT COUNT(*) FROM whatsapp_instances');
    console.log(`📱 WhatsApp instances: ${instancesCount.rows[0].count}`);
    
    const contactsCount = await this.pool.query('SELECT COUNT(*) FROM whatsapp_contacts');
    console.log(`👤 WhatsApp contacts: ${contactsCount.rows[0].count}`);
    
    const messagesCount = await this.pool.query('SELECT COUNT(*) FROM whatsapp_messages');
    console.log(`💬 WhatsApp messages: ${messagesCount.rows[0].count}`);
    
    // Check sentiment analyses
    const sentimentsCount = await this.pool.query('SELECT COUNT(*) FROM sentiment_analyses');
    console.log(`💭 Sentiment analyses: ${sentimentsCount.rows[0].count}`);
    
    // Check AI data
    const aiCount = await this.pool.query('SELECT COUNT(*) FROM recruitment.lead_analysis_history');
    console.log(`🤖 AI analyses: ${aiCount.rows[0].count}`);
  }

  async checkIndexes() {
    console.log('📈 Checking database indexes...');
    
    const indexResult = await this.pool.query(`
      SELECT 
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes 
      WHERE schemaname IN ('public', 'recruitment')
      ORDER BY schemaname, tablename, indexname
    `);
    
    console.log(`✅ Found ${indexResult.rows.length} indexes`);
    
    // Check for critical indexes
    const criticalIndexes = [
      'idx_leads_organization_id',
      'idx_whatsapp_messages_organization',
      'idx_sentiment_analyses_organization',
      'idx_whatsapp_contacts_organization'
    ];
    
    for (const indexName of criticalIndexes) {
      const exists = indexResult.rows.some(row => row.indexname === indexName);
      if (exists) {
        console.log(`✅ Critical index ${indexName} exists`);
      } else {
        console.log(`⚠️ Critical index ${indexName} missing`);
      }
    }
  }
}

// Run verification if called directly
if (require.main === module) {
  const verifier = new MigrationVerifier();
  verifier.verifyMigration()
    .then(() => {
      console.log('🎉 Migration verification completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Migration verification failed:', error);
      process.exit(1);
    });
}

module.exports = MigrationVerifier;

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class SupabaseBackup {
  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    this.backupDir = path.join(__dirname, '../database/backups');
    
    // Create backup directory if it doesn't exist
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  async backupAll() {
    console.log('🔄 Starting Supabase backup...');
    
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(this.backupDir, `supabase-backup-${timestamp}.json`);
      
      const backup = {
        timestamp: new Date().toISOString(),
        organizations: await this.backupOrganizations(),
        leads: await this.backupLeads(),
        whatsappInstances: await this.backupWhatsAppInstances(),
        whatsappContacts: await this.backupWhatsAppContacts(),
        whatsappMessages: await this.backupWhatsAppMessages(),
        sentimentAnalyses: await this.backupSentimentAnalyses(),
        leadAnalysisHistory: await this.backupLeadAnalysisHistory(),
        voiceCalls: await this.backupVoiceCalls(),
        aiInsights: await this.backupAIInsights()
      };

      fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
      console.log(`✅ Backup completed: ${backupFile}`);
      
      return backupFile;
    } catch (error) {
      console.error('❌ Backup failed:', error);
      throw error;
    }
  }

  async backupOrganizations() {
    console.log('📊 Backing up organizations...');
    const { data, error } = await this.supabase
      .from('organizations')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} organizations`);
    return data;
  }

  async backupLeads() {
    console.log('👥 Backing up leads...');
    const { data, error } = await this.supabase
      .from('recruitment.leads')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} leads`);
    return data;
  }

  async backupWhatsAppInstances() {
    console.log('📱 Backing up WhatsApp instances...');
    const { data, error } = await this.supabase
      .from('whatsapp_instances')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} WhatsApp instances`);
    return data;
  }

  async backupWhatsAppContacts() {
    console.log('👤 Backing up WhatsApp contacts...');
    const { data, error } = await this.supabase
      .from('whatsapp_contacts')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} WhatsApp contacts`);
    return data;
  }

  async backupWhatsAppMessages() {
    console.log('💬 Backing up WhatsApp messages...');
    const { data, error } = await this.supabase
      .from('whatsapp_messages')
      .select('*')
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} WhatsApp messages`);
    return data;
  }

  async backupSentimentAnalyses() {
    console.log('💭 Backing up sentiment analyses...');
    const { data, error } = await this.supabase
      .from('sentiment_analyses')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} sentiment analyses`);
    return data;
  }

  async backupLeadAnalysisHistory() {
    console.log('🤖 Backing up lead analysis history...');
    const { data, error } = await this.supabase
      .from('recruitment.lead_analysis_history')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} lead analysis history records`);
    return data;
  }

  async backupVoiceCalls() {
    console.log('📞 Backing up voice calls...');
    const { data, error } = await this.supabase
      .from('voice_calls')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} voice calls`);
    return data;
  }

  async backupAIInsights() {
    console.log('🧠 Backing up AI insights...');
    const { data, error } = await this.supabase
      .from('ai_insights')
      .select('*');
    
    if (error) throw error;
    console.log(`✅ Backed up ${data.length} AI insights`);
    return data;
  }
}

// Run backup if called directly
if (require.main === module) {
  const backup = new SupabaseBackup();
  backup.backupAll()
    .then(file => {
      console.log(`🎉 Backup completed successfully: ${file}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Backup failed:', error);
      process.exit(1);
    });
}

module.exports = SupabaseBackup;

import { createClient } from '@supabase/supabase-js';
import { DatabaseService } from '../src/config/database';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface MigrationConfig {
  supabaseUrl: string;
  supabaseKey: string;
  postgresUrl: string;
}

class SupabaseToPostgresMigrator {
  private supabase: any;
  private db: DatabaseService;

  constructor(config: MigrationConfig) {
    this.supabase = createClient(config.supabaseUrl, config.supabaseKey);
    this.db = DatabaseService.getInstance();
  }

  async migrateAll() {
    console.log('🚀 Starting migration from Supabase to PostgreSQL...');
    
    try {
      // 1. Migrate organizations
      await this.migrateOrganizations();
      
      // 2. Migrate leads
      await this.migrateLeads();
      
      // 3. Migrate WhatsApp data
      await this.migrateWhatsAppData();
      
      // 4. Migrate AI analysis data
      await this.migrateAIData();
      
      // 5. Migrate sentiment analyses
      await this.migrateSentimentAnalyses();
      
      console.log('✅ Migration completed successfully!');
    } catch (error) {
      console.error('❌ Migration failed:', error);
      throw error;
    }
  }

  private async migrateOrganizations() {
    console.log('📊 Migrating organizations...');
    
    const { data: orgs, error } = await this.supabase
      .from('organizations')
      .select('*');

    if (error) throw error;

    for (const org of orgs) {
      await this.db.query(`
        INSERT INTO organizations (id, name, created_at, updated_at)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          updated_at = EXCLUDED.updated_at
      `, [org.id, org.name, org.created_at, org.updated_at]);
    }

    console.log(`✅ Migrated ${orgs.length} organizations`);
  }

  private async migrateLeads() {
    console.log('👥 Migrating leads...');
    
    const { data: leads, error } = await this.supabase
      .from('recruitment.leads')
      .select('*');

    if (error) throw error;

    for (const lead of leads) {
      await this.db.query(`
        INSERT INTO recruitment.leads (
          id, organization_id, name, email, phone, channel, course,
          status, status_leads, etapa, funnel_stage, last_contact_at,
          responsible_person, notes, location, segments,
          ai_profile, conversion_score, last_ai_analysis_at,
          ai_classification, ai_confidence_level, predicted_enrollment_date,
          custom_incentives, thread_id, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          email = EXCLUDED.email,
          phone = EXCLUDED.phone,
          updated_at = EXCLUDED.updated_at
      `, [
        lead.id, lead.organization_id, lead.name, lead.email, lead.phone,
        lead.channel, lead.course, lead.status, lead.status_leads,
        lead.etapa, lead.funnel_stage, lead.last_contact_at,
        lead.responsible_person, lead.notes, lead.location, lead.segments,
        lead.ai_profile, lead.conversion_score, lead.last_ai_analysis_at,
        lead.ai_classification, lead.ai_confidence_level, lead.predicted_enrollment_date,
        lead.custom_incentives, lead.thread_id, lead.created_at, lead.updated_at
      ]);
    }

    console.log(`✅ Migrated ${leads.length} leads`);
  }

  private async migrateWhatsAppData() {
    console.log('📱 Migrating WhatsApp data...');
    
    // Migrate WhatsApp instances
    const { data: instances, error: instancesError } = await this.supabase
      .from('whatsapp_instances')
      .select('*');

    if (instancesError) throw instancesError;

    for (const instance of instances) {
      await this.db.query(`
        INSERT INTO whatsapp_instances (id, organization_id, instance_name, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          updated_at = EXCLUDED.updated_at
      `, [instance.id, instance.organization_id, instance.instance_name, instance.status, instance.created_at, instance.updated_at]);
    }

    // Migrate WhatsApp contacts
    const { data: contacts, error: contactsError } = await this.supabase
      .from('whatsapp_contacts')
      .select('*');

    if (contactsError) throw contactsError;

    for (const contact of contacts) {
      await this.db.query(`
        INSERT INTO whatsapp_contacts (
          id, organization_id, phone, name, status, ai_active,
          conversation_status, thread_id, lead_id, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          status = EXCLUDED.status,
          updated_at = EXCLUDED.updated_at
      `, [
        contact.id, contact.organization_id, contact.phone, contact.name,
        contact.status, contact.ai_active, contact.conversation_status,
        contact.thread_id, contact.lead_id, contact.created_at, contact.updated_at
      ]);
    }

    // Migrate WhatsApp messages
    const { data: messages, error: messagesError } = await this.supabase
      .from('whatsapp_messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (messagesError) throw messagesError;

    for (const message of messages) {
      await this.db.query(`
        INSERT INTO whatsapp_messages (
          id, organization_id, contact_id, student_id, message, direction,
          sent_at, status, is_ai_response, agent_id, thread_id, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (id) DO NOTHING
      `, [
        message.id, message.organization_id, message.contact_id, message.student_id,
        message.message, message.direction, message.sent_at, message.status,
        message.is_ai_response, message.agent_id, message.thread_id,
        message.created_at, message.updated_at
      ]);
    }

    console.log(`✅ Migrated WhatsApp data: ${instances.length} instances, ${contacts.length} contacts, ${messages.length} messages`);
  }

  private async migrateAIData() {
    console.log('🤖 Migrating AI analysis data...');
    
    // Migrate lead analysis history
    const { data: analyses, error } = await this.supabase
      .from('recruitment.lead_analysis_history')
      .select('*');

    if (error) throw error;

    for (const analysis of analyses) {
      await this.db.query(`
        INSERT INTO recruitment.lead_analysis_history (
          id, lead_id, organization_id, analysis_type, input_data,
          ai_response, classification, score, confidence_level, reasoning,
          model_version, tokens_used, processing_time_ms, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        ON CONFLICT (id) DO NOTHING
      `, [
        analysis.id, analysis.lead_id, analysis.organization_id, analysis.analysis_type,
        analysis.input_data, analysis.ai_response, analysis.classification, analysis.score,
        analysis.confidence_level, analysis.reasoning, analysis.model_version,
        analysis.tokens_used, analysis.processing_time_ms, analysis.created_at
      ]);
    }

    console.log(`✅ Migrated ${analyses.length} AI analyses`);
  }

  private async migrateSentimentAnalyses() {
    console.log('💭 Migrating sentiment analyses...');
    
    const { data: sentiments, error } = await this.supabase
      .from('sentiment_analyses')
      .select('*');

    if (error) throw error;

    for (const sentiment of sentiments) {
      await this.db.query(`
        INSERT INTO sentiment_analyses (
          id, organization_id, contact_id, analysis_text, messages_analyzed,
          last_displayed_at, display_count, conversation_status, should_display,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (id) DO UPDATE SET
          analysis_text = EXCLUDED.analysis_text,
          updated_at = EXCLUDED.updated_at
      `, [
        sentiment.id, sentiment.organization_id, sentiment.contact_id,
        sentiment.analysis_text, sentiment.messages_analyzed, sentiment.last_displayed_at,
        sentiment.display_count, sentiment.conversation_status, sentiment.should_display,
        sentiment.created_at, sentiment.updated_at
      ]);
    }

    console.log(`✅ Migrated ${sentiments.length} sentiment analyses`);
  }
}

// Usage
const migrator = new SupabaseToPostgresMigrator({
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  postgresUrl: process.env.DATABASE_URL!
});

migrator.migrateAll().catch(console.error);

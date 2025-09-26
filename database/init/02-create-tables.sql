-- Create all required tables for the UNE AI WhatsApp Backend

-- ===================================
-- 1. ORGANIZATIONS TABLE
-- ===================================
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- 2. LEADS TABLE (recruitment schema)
-- ===================================
CREATE TABLE IF NOT EXISTS recruitment.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    channel VARCHAR(50) NOT NULL DEFAULT 'whatsapp',
    course VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'NOVO',
    status_leads VARCHAR(20) NOT NULL DEFAULT 'NOVO',
    etapa VARCHAR(50) NOT NULL DEFAULT 'CONTATO',
    funnel_stage VARCHAR(100),
    last_contact_at TIMESTAMP WITH TIME ZONE,
    responsible_person VARCHAR(255),
    notes TEXT,
    location VARCHAR(255),
    segments TEXT[],
    
    -- AI Fields
    ai_profile JSONB,
    conversion_score NUMERIC(5,2) CHECK (conversion_score >= 0 AND conversion_score <= 100),
    last_ai_analysis_at TIMESTAMP WITH TIME ZONE,
    ai_classification VARCHAR(20),
    ai_confidence_level VARCHAR(10) CHECK (ai_confidence_level IN ('alto', 'medio', 'baixo')),
    predicted_enrollment_date DATE,
    custom_incentives TEXT[],
    thread_id VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT fk_leads_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- ===================================
-- 3. WHATSAPP INSTANCES
-- ===================================
CREATE TABLE IF NOT EXISTS whatsapp_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    instance_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'disconnected',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_whatsapp_instances_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- ===================================
-- 4. WHATSAPP CONTACTS
-- ===================================
CREATE TABLE IF NOT EXISTS whatsapp_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    phone VARCHAR(20) NOT NULL,
    name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active',
    ai_active BOOLEAN DEFAULT true,
    conversation_status VARCHAR(50) DEFAULT 'active',
    thread_id VARCHAR(255),
    lead_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_whatsapp_contacts_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_whatsapp_contacts_lead FOREIGN KEY (lead_id) 
        REFERENCES recruitment.leads(id) ON DELETE SET NULL
);

-- ===================================
-- 5. WHATSAPP MESSAGES
-- ===================================
CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id VARCHAR(255) PRIMARY KEY,
    organization_id UUID NOT NULL,
    contact_id UUID,
    student_id UUID,
    message TEXT,
    direction VARCHAR(20) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'sent',
    is_ai_response BOOLEAN DEFAULT false,
    agent_id UUID,
    thread_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_whatsapp_messages_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_whatsapp_messages_contact FOREIGN KEY (contact_id) 
        REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    CONSTRAINT fk_whatsapp_messages_lead FOREIGN KEY (student_id) 
        REFERENCES recruitment.leads(id) ON DELETE CASCADE
);

-- ===================================
-- 6. SENTIMENT ANALYSES
-- ===================================
CREATE TABLE IF NOT EXISTS sentiment_analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    contact_id UUID NOT NULL,
    analysis_text TEXT NOT NULL,
    messages_analyzed INTEGER NOT NULL DEFAULT 0,
    last_displayed_at TIMESTAMP WITH TIME ZONE,
    display_count INTEGER DEFAULT 0,
    conversation_status VARCHAR(50) DEFAULT 'active',
    should_display BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_sentiment_analyses_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_sentiment_analyses_contact FOREIGN KEY (contact_id) 
        REFERENCES whatsapp_contacts(id) ON DELETE CASCADE
);

-- ===================================
-- 7. CONVERSATION MESSAGE COUNTERS
-- ===================================
CREATE TABLE IF NOT EXISTS conversation_message_counters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    contact_id UUID NOT NULL,
    message_count INTEGER DEFAULT 0,
    last_analysis_at TIMESTAMP WITH TIME ZONE,
    conversation_status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(organization_id, contact_id),
    
    CONSTRAINT fk_conversation_counters_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_conversation_counters_contact FOREIGN KEY (contact_id) 
        REFERENCES whatsapp_contacts(id) ON DELETE CASCADE
);

-- ===================================
-- 8. LEAD ANALYSIS HISTORY
-- ===================================
CREATE TABLE IF NOT EXISTS recruitment.lead_analysis_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    analysis_type VARCHAR(50) NOT NULL,
    input_data JSONB NOT NULL,
    ai_response JSONB NOT NULL,
    classification VARCHAR(20),
    score NUMERIC(5,2),
    confidence_level VARCHAR(10),
    reasoning TEXT,
    model_version VARCHAR(50),
    tokens_used INTEGER,
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_lead_analysis_lead FOREIGN KEY (lead_id) 
        REFERENCES recruitment.leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_analysis_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- ===================================
-- 9. VOICE CALLS
-- ===================================
CREATE TABLE IF NOT EXISTS voice_calls (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL,
    contact_id UUID,
    student_id UUID,
    direction VARCHAR(20) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'queued',
    is_ai_call BOOLEAN DEFAULT false,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    vapi_call_id VARCHAR(255),
    call_answered BOOLEAN DEFAULT false,
    call_completed BOOLEAN DEFAULT false,
    vapi_request JSONB,
    monitoring_start_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_voice_calls_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_voice_calls_contact FOREIGN KEY (contact_id) 
        REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    CONSTRAINT fk_voice_calls_lead FOREIGN KEY (student_id) 
        REFERENCES recruitment.leads(id) ON DELETE CASCADE
);

-- ===================================
-- 10. AI INSIGHTS
-- ===================================
CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    insight_type VARCHAR(50) NOT NULL,
    insight_data JSONB NOT NULL,
    confidence_score NUMERIC(3,2),
    thread_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_ai_insights_lead FOREIGN KEY (lead_id) 
        REFERENCES recruitment.leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_ai_insights_organization FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- ===================================
-- CREATE INDEXES FOR PERFORMANCE
-- ===================================

-- Organizations indexes
CREATE INDEX IF NOT EXISTS idx_organizations_name ON organizations(name);

-- Leads indexes
CREATE INDEX IF NOT EXISTS idx_leads_organization_id ON recruitment.leads(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_ai_classification ON recruitment.leads(ai_classification);
CREATE INDEX IF NOT EXISTS idx_leads_conversion_score ON recruitment.leads(conversion_score);
CREATE INDEX IF NOT EXISTS idx_leads_last_ai_analysis ON recruitment.leads(last_ai_analysis_at);
CREATE INDEX IF NOT EXISTS idx_leads_last_contact ON recruitment.leads(last_contact_at);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON recruitment.leads(phone);

-- WhatsApp instances indexes
CREATE INDEX IF NOT EXISTS idx_whatsapp_instances_organization ON whatsapp_instances(organization_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_instances_name ON whatsapp_instances(instance_name);

-- WhatsApp contacts indexes
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_organization ON whatsapp_contacts(organization_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_phone ON whatsapp_contacts(phone);
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_lead ON whatsapp_contacts(lead_id);

-- WhatsApp messages indexes
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_organization ON whatsapp_messages(organization_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_contact ON whatsapp_messages(contact_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_lead ON whatsapp_messages(student_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_sent_at ON whatsapp_messages(sent_at);
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_direction ON whatsapp_messages(direction);

-- Sentiment analyses indexes
CREATE INDEX IF NOT EXISTS idx_sentiment_analyses_organization ON sentiment_analyses(organization_id);
CREATE INDEX IF NOT EXISTS idx_sentiment_analyses_contact ON sentiment_analyses(contact_id);
CREATE INDEX IF NOT EXISTS idx_sentiment_analyses_created_at ON sentiment_analyses(created_at);
CREATE INDEX IF NOT EXISTS idx_sentiment_analyses_conversation_status ON sentiment_analyses(conversation_status);
CREATE INDEX IF NOT EXISTS idx_sentiment_analyses_should_display ON sentiment_analyses(should_display);

-- Conversation counters indexes
CREATE INDEX IF NOT EXISTS idx_conversation_counters_organization ON conversation_message_counters(organization_id);
CREATE INDEX IF NOT EXISTS idx_conversation_counters_contact ON conversation_message_counters(contact_id);
CREATE INDEX IF NOT EXISTS idx_conversation_counters_status ON conversation_message_counters(conversation_status);

-- Lead analysis history indexes
CREATE INDEX IF NOT EXISTS idx_lead_analysis_lead_id ON recruitment.lead_analysis_history(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_analysis_organization_id ON recruitment.lead_analysis_history(organization_id);
CREATE INDEX IF NOT EXISTS idx_lead_analysis_type ON recruitment.lead_analysis_history(analysis_type);
CREATE INDEX IF NOT EXISTS idx_lead_analysis_created_at ON recruitment.lead_analysis_history(created_at);

-- Voice calls indexes
CREATE INDEX IF NOT EXISTS idx_voice_calls_organization ON voice_calls(organization_id);
CREATE INDEX IF NOT EXISTS idx_voice_calls_contact ON voice_calls(contact_id);
CREATE INDEX IF NOT EXISTS idx_voice_calls_lead ON voice_calls(student_id);
CREATE INDEX IF NOT EXISTS idx_voice_calls_status ON voice_calls(status);
CREATE INDEX IF NOT EXISTS idx_voice_calls_started_at ON voice_calls(started_at);

-- AI insights indexes
CREATE INDEX IF NOT EXISTS idx_ai_insights_lead_id ON ai_insights(lead_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_organization_id ON ai_insights(organization_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_type ON ai_insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_ai_insights_created_at ON ai_insights(created_at);

-- ===================================
-- CREATE TRIGGERS FOR UPDATED_AT
-- ===================================

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for tables with updated_at
CREATE TRIGGER trigger_organizations_updated_at
    BEFORE UPDATE ON organizations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_leads_updated_at
    BEFORE UPDATE ON recruitment.leads
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_whatsapp_instances_updated_at
    BEFORE UPDATE ON whatsapp_instances
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_whatsapp_contacts_updated_at
    BEFORE UPDATE ON whatsapp_contacts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_whatsapp_messages_updated_at
    BEFORE UPDATE ON whatsapp_messages
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_sentiment_analyses_updated_at
    BEFORE UPDATE ON sentiment_analyses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_conversation_counters_updated_at
    BEFORE UPDATE ON conversation_message_counters
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_voice_calls_updated_at
    BEFORE UPDATE ON voice_calls
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

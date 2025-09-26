# UNE AI WhatsApp Backend

A comprehensive WhatsApp backend solution with PostgreSQL, supporting voice, text, and image processing with AI capabilities.

## 🚀 Features

- **WhatsApp Integration**: Complete WhatsApp Business API integration
- **Voice Processing**: VAPI integration for voice calls and transcription
- **AI Analysis**: OpenAI GPT-4 integration for lead classification and sentiment analysis
- **PostgreSQL Database**: Local PostgreSQL with Docker for full control
- **Redis Caching**: Redis for performance optimization
- **Docker Support**: Complete Docker containerization
- **Migration Tools**: Easy migration from Supabase to PostgreSQL

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   WhatsApp      │    │   OpenAI GPT     │    │   PostgreSQL    │
│   Messages      │───▶│   Analysis       │───▶│   Database      │
│                 │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                        │                        │
         ▼                        ▼                        ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ Lead            │    │ Classification   │    │ Enriched        │
│ Classification  │    │ Service          │    │ Lead Data       │
│ Service         │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL client tools (optional)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd /home/ailton/resources/code/grupounite/une-ai-whatsapp-backend
cp env.template .env
# Edit .env with your configuration
```

### 2. Start with Docker

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 3. Initialize Database

```bash
# Run database migrations
docker-compose exec app npm run migrate

# Verify migration
docker-compose exec app npm run verify-migration
```

### 4. Migrate from Supabase (Optional)

```bash
# Backup Supabase data
docker-compose exec app npm run backup-supabase

# Migrate data from Supabase
docker-compose exec app npm run migrate:data
```

## 🔧 Configuration

### Environment Variables

```bash
# Database Configuration
DATABASE_URL=postgresql://une_ai_user:une_ai_p@ssw0rd@localhost:5432/une_ai_whatsapp
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=une_ai_whatsapp
POSTGRES_USER=une_ai_user
POSTGRES_PASSWORD=une_ai_p@ssw0rd

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Application Configuration
NODE_ENV=development
PORT=3001

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# WhatsApp Configuration
EVOLUTION_URL=https://evo.ganchodigital.com.br
EVOLUTION_API_KEY=your_evolution_api_key

# VAPI Configuration
VAPI_API_KEY=your_vapi_api_key
VAPI_ORG_ID=your_vapi_org_id
VAPI_PRIVATE_KEY=your_vapi_private_key
VAPI_WEBHOOK_URL=https://your-domain.com/api/webhook/vapi
VAPI_PHONE_NUMBER_ID=your_phone_number_id
```

## 📊 Database Schema

### Core Tables

- **organizations**: Organization management
- **recruitment.leads**: Lead management with AI fields
- **whatsapp_instances**: WhatsApp instance management
- **whatsapp_contacts**: WhatsApp contact management
- **whatsapp_messages**: Message storage and processing
- **sentiment_analyses**: AI sentiment analysis results
- **voice_calls**: Voice call management and transcription
- **ai_insights**: AI-generated insights and recommendations

### AI Features

- **Lead Classification**: Automatic lead categorization (INT, NAO, AGI, FAQ, ESC, ESP)
- **Sentiment Analysis**: Real-time sentiment tracking
- **Conversion Scoring**: AI-powered conversion probability scoring
- **Voice Transcription**: Automatic voice-to-text conversion
- **Thread Management**: Persistent conversation threads

## 🛠️ Development

### Local Development

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev

# Build for production
npm run build

# Start production
npm start
```

### Database Management

```bash
# Run migrations
npm run migrate

# Verify migration
npm run verify-migration

# Backup data
npm run backup-supabase
```

### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f app

# Restart services
docker-compose restart

# Rebuild and start
docker-compose up -d --build
```

## 📈 Monitoring

### Health Checks

- **Application**: `http://localhost:3001/health`
- **Status**: `http://localhost:3001/api/status`

### Database Monitoring

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U une_ai_user -d une_ai_whatsapp

# Check table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname IN ('public', 'recruitment')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 🔄 Migration from Supabase

### Step-by-Step Migration

1. **Backup Supabase Data**
   ```bash
   npm run backup-supabase
   ```

2. **Start PostgreSQL**
   ```bash
   docker-compose up -d postgres
   ```

3. **Initialize Database**
   ```bash
   npm run migrate
   ```

4. **Migrate Data**
   ```bash
   npm run migrate:data
   ```

5. **Verify Migration**
   ```bash
   npm run verify-migration
   ```

6. **Start Full Application**
   ```bash
   docker-compose up -d
   ```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check if PostgreSQL is running
   docker-compose ps postgres
   
   # Check logs
   docker-compose logs postgres
   ```

2. **Migration Failed**
   ```bash
   # Check database logs
   docker-compose logs postgres
   
   # Reset database
   docker-compose down -v
   docker-compose up -d postgres
   ```

3. **Application Won't Start**
   ```bash
   # Check application logs
   docker-compose logs app
   
   # Rebuild container
   docker-compose up -d --build app
   ```

### Performance Optimization

1. **Database Indexes**: All critical indexes are created automatically
2. **Connection Pooling**: Configured for optimal performance
3. **Redis Caching**: Available for session and data caching
4. **Docker Resources**: Adjust memory and CPU limits as needed

## 📚 API Documentation

### Health Endpoints

- `GET /health` - Application health check
- `GET /api/status` - Application status and version

### WhatsApp Endpoints

- `POST /api/webhook/whatsapp` - WhatsApp webhook handler
- `GET /api/whatsapp/instances` - List WhatsApp instances
- `POST /api/whatsapp/send` - Send WhatsApp message

### AI Endpoints

- `POST /api/ai/analyze` - Analyze lead with AI
- `GET /api/ai/insights/:leadId` - Get AI insights for lead
- `POST /api/ai/classify` - Classify lead automatically

### Voice Endpoints

- `POST /api/voice/call` - Initiate voice call
- `GET /api/voice/status/:callId` - Get call status
- `POST /api/webhook/vapi` - VAPI webhook handler

## 🔒 Security

- **Environment Variables**: All sensitive data in environment variables
- **Database Security**: PostgreSQL with user-based access control
- **Docker Security**: Non-root user in containers
- **Network Security**: Isolated Docker network

## 📞 Support

For issues and questions:

1. Check the logs: `docker-compose logs -f`
2. Verify configuration: Check `.env` file
3. Test database connection: `npm run verify-migration`
4. Review this documentation

## 🎯 Next Steps

1. **Configure WhatsApp**: Set up Evolution API integration
2. **Configure VAPI**: Set up voice call integration
3. **Configure OpenAI**: Set up AI analysis
4. **Test Migration**: Run full migration from Supabase
5. **Deploy**: Use Docker Compose for production deployment

---

**Status**: ✅ Ready for Testing  
**Version**: 1.0.0  
**Last Updated**: January 2025

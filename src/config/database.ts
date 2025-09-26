import { Pool, PoolClient } from 'pg';
import { createClient } from 'redis';

// PostgreSQL Connection Pool
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB || 'une_ai_whatsapp',
  user: process.env.POSTGRES_USER || 'une_ai_user',
  password: process.env.POSTGRES_PASSWORD || 'une_ai_p@ssw0rd',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Redis Client
const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.on('error', (err) => console.error('Redis Client Error', err));
redis.on('connect', () => console.log('Redis Connected'));

// Database query helper
export class DatabaseService {
  private static instance: DatabaseService;
  private pool: Pool;
  private redis: typeof redis;

  private constructor() {
    this.pool = pool;
    this.redis = redis;
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async query(text: string, params?: any[]): Promise<any> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }

  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getRedis() {
    if (!this.redis.isOpen) {
      await this.redis.connect();
    }
    return this.redis;
  }

  async close() {
    await this.pool.end();
    await this.redis.quit();
  }
}

export default DatabaseService;

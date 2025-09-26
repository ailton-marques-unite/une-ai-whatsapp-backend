import { DatabaseService } from '../../config/database';

export abstract class BaseService {
  protected db: DatabaseService;

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  protected async query(text: string, params?: any[]): Promise<any> {
    return await this.db.query(text, params);
  }

  protected async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    return await this.db.transaction(callback);
  }
}

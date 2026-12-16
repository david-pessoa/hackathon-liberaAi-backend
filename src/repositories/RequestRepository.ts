import { AppDataSource } from '../config/data-source';
import { Request } from '../entities/Request';

export const requestRepository = AppDataSource.getRepository(Request);
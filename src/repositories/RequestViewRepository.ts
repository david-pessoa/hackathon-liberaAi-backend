import { AppDataSource } from '../config/data-source';
import { RequestView } from '../entities/RequestView';

export const requestViewRepository = AppDataSource.getRepository(RequestView)
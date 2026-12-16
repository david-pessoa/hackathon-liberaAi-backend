import { AppDataSource } from "../config/data-source";
import { DocumentType } from "../entities/DocumentType";

export const documentTypeRepository = AppDataSource.getRepository(DocumentType)
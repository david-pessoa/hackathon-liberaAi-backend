import { AppDataSource } from "../config/data-source";
import { Modality } from "../entities/Modality";

export const modalityRepository = AppDataSource.getRepository(Modality)
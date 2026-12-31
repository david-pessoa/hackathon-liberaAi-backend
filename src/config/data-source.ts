import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { env } from './env';

import { Modality } from '../entities/Modality';
import { Request } from '../entities/Request';
import { RequestView } from '../entities/RequestView';
import { StatusHistory } from '../entities/StatusHistory';
import { User } from '../entities/User';
import { Role } from '../entities/Role';
import { Comment } from '../entities/Comment';
import { Document } from '../entities/Document';
import { DocumentType } from '../entities/DocumentType';
import { RequestDocumentReview } from '../entities/RequestDocumentReview';

import { InitialSchema1797285366489 } from '../migrations/1797285366489-InitialSchema';
import { AddPurposeFieldToRequest1797291232111 } from '../migrations/1797291232111-AddPurposeFieldToRequest';
import { AddDocumentsTables1797296902686 } from '../migrations/1797296902686-AddDocumentsTables';
import { AddManyToManyTables1797298316981 } from '../migrations/1797298316981-AddManyToManyTables';
import { IncomeNullable1797367609701 } from '../migrations/1797367609701-IncomeNullable';
import { DeleteRequestImageColumn1797369708200 } from '../migrations/1797369708200-DeleteRequestImageColumn';
import { CreatePhoneColumn1797431872159 } from '../migrations/1797431872159-CreatePhoneColumn';
import { AddCascades1797460947284 } from '../migrations/1797460947284-AddCascades';
import { AddFieldNameToDocTypeTable1797690288152 } from '../migrations/1797690288152-AddFieldNameToDocTypeTable';
import { AddRejectedStatus1797901521266 } from '../migrations/1797901521266-AddRejectedStatus';
import { FixStatusHistoryTable1797904955722 } from '../migrations/1797904955722-fixStatusHistoryTable';
import { CreateFieldName1798054086771 } from '../migrations/1798054086771-CreateFieldName';
import { AddJSONColumn1798167111403 } from '../migrations/1798167111403-AddJSONColumn';
import { SeedModalityDocuments1798537795396 } from '../migrations/1798537795396-SeedModalityDocuments';
import { AddRequestDocumentReviews1798588800000 } from '../migrations/1798588800000-AddRequestDocumentReviews';
import { AddInstallmentOptions1798675200000 } from '../migrations/1798675200000-AddInstallmentOptions';

export const AppDataSource = new DataSource({
  type: 'postgres',
  // ssl: {
  //   rejectUnauthorized: false,
  // },
  host: env.database.host,
  port: env.database.port,
  username: env.database.username,
  password: env.database.password,
  database: env.database.name,
  synchronize: false,
  logging: false,
  entities: [
    Comment,
    Modality,
    Request,
    RequestView,
    StatusHistory,
    User,
    Role,
    Document,
    DocumentType,
    RequestDocumentReview,
  ],
  migrations: [
    InitialSchema1797285366489,
    AddPurposeFieldToRequest1797291232111,
    AddDocumentsTables1797296902686,
    AddManyToManyTables1797298316981,
    IncomeNullable1797367609701,
    DeleteRequestImageColumn1797369708200,
    CreatePhoneColumn1797431872159,
    AddCascades1797460947284,
    AddFieldNameToDocTypeTable1797690288152,
    AddRejectedStatus1797901521266,
    FixStatusHistoryTable1797904955722,
    CreateFieldName1798054086771,
    AddJSONColumn1798167111403,
    SeedModalityDocuments1798537795396,
    AddRequestDocumentReviews1798588800000,
    AddInstallmentOptions1798675200000,
  ],
});

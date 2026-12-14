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
    Role
  ],
  migrations: [

  ],
});

import 'reflect-metadata';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import cors from 'cors';

import { userRouter } from './routes/user.routes';
import { authRouter } from './routes/auth.routes';
import { errorHandler } from './middlewares/errorHandler';
import { env } from './config/env';
import { categoryRouter } from './routes/categories.routes';
import { occurrenceRouter } from './routes/occurrence.route';

export const app = express();

const swaggerDocument = YAML.load('./src/docs/openapi.yaml');
const swaggerOptions = {
  swaggerOptions: {
    persistAuthorization: true,
  },
  customCss: `
    .parameter__empty_value_toggle {
      display: none !important;
    }
  `,
};

app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));

app.use(cors({
  origin: env.cors.origin,
  credentials: true,
}));

// Rotas da aplicação
app.use('/api/users', userRouter); // cadastro de usuários
app.use('/api/auth', authRouter); // login
app.use('/api/categories', categoryRouter) // Categorias
app.use('/api/occurrences', occurrenceRouter) // Ocorrências

// Middleware de erros
app.use(errorHandler);

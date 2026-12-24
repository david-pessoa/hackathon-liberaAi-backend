import 'reflect-metadata';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import cors from 'cors';

import { userRouter } from './routes/user.routes';
import { authRouter } from './routes/auth.routes';
import { errorHandler } from './middlewares/errorHandler';
import { env } from './config/env';
import { documentTypeRouter } from './routes/documentType.routes';
import { requestRouter } from './routes/request.routes';
import { modalityRouter } from './routes/modality.routes';
import { documentRouter } from './routes/document.routes';
import { commentRouter } from './routes/comment.routes';
import { authorizeRoles } from './middlewares/authMiddleware';
import { otherRouter } from './routes/other.routes';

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
app.use('/api/requests', requestRouter) // Solicitações de crédito

app.use('/api/document/types', documentTypeRouter)
app.use('/api/modalities', modalityRouter)
app.use('/api/documents', documentRouter)
app.use('/api/comments', commentRouter)

app.use('/api', otherRouter)

// Middleware de erros
app.use(errorHandler);

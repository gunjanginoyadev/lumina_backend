import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import router from './routes';
import { errorHandler, notFoundHandler } from './core/middleware/errorHandler';

const app = express();

// Global middlewares
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(morgan('dev'));

// API routes
app.use('/api', router);

// 404 and error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
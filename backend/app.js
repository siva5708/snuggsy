import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import cors from 'cors';

import product from './routes/productRoutes.js';
import order from './routes/orderRoutes.js';
import user from './routes/userRoutes.js';
import payment from './routes/paymentRoutes.js';
import wishlistRoutes from './routes/wishlistRoute.js';

import errorHandleMiddleware from './middleware/error.js';

const app = express();
dotenv.config({ path: 'backend/config/config.env' });

// ✅ Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// ✅ File Upload
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/',
}));

// ✅ CORS
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// ✅ Routes
app.use('/api/v1', product);
app.use('/api/v1', user);
app.use('/api/v1/order', order);  // 
app.use('/api/v1', wishlistRoutes);
app.use('/api/v1', payment);

// ✅ Global Error Handler
app.use(errorHandleMiddleware);

export default app;

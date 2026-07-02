import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';

import connectDB from './src/config/db.js';
import { initSocket } from './src/config/socket.js';
import { corsOrigin } from './src/config/cors.js';
import { errorHandler, notFound } from './src/middleware/errorHandler.js';

import authRoutes from './src/routes/authRoutes.js';
import categoryRoutes from './src/routes/categoryRoutes.js';
import menuRoutes from './src/routes/menuRoutes.js';
import orderRoutes from './src/routes/orderRoutes.js';

// โหลดค่าจาก .env
dotenv.config();

// เชื่อมต่อฐานข้อมูล
connectDB();

const app = express();

// ── Global Middleware ──────────────────────────────────────────
app.use(express.json()); // อ่าน JSON body
app.use(cors({ origin: corsOrigin, credentials: true }));

// log request ตอน development
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// ── Routes ─────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'DineFlow API กำลังทำงาน 🍜' })
);

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// ── Error Handling (ต้องอยู่ล่างสุด) ────────────────────────────
app.use(notFound);
app.use(errorHandler);

// สร้าง HTTP server เอง เพื่อให้ Socket.IO เกาะไปกับพอร์ตเดียวกับ Express ได้
const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
  )
);

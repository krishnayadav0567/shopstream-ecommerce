// TODO (You write this!):
// 1. Load dotenv.config()
// 2. Create Express app with cors() and express.json()
// 3. Add GET /health -> { status: 'ok', service: 'auth-service' }
// 4. Mount authRoutes at /api/auth
// 5. Connect MongoDB (mongoose.connect) and Redis (connectRedis), then app.listen(PORT)


import Express from 'express';

import authRoutes from './routes/authRoutes';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {redisConnect} from "./config/redis";
dotenv.config();

mongoose.connect(process.env.MONGO_URI!)

const PORT = process.env.PORT || 4001;

const app = Express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(Express.json());

app.use("/api/auth", authRoutes);

redisConnect();

app.listen(PORT, () => {
    console.log('Listenning at Port 4001');
})
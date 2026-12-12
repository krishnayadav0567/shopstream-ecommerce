// TODO (You write this!):
// 1. Setup Express + cors + express.json() + GET /health
// 2. Mount notificationRoutes at /api/notifications
// 3. Connect MongoDB, start Kafka consumer, then app.listen(PORT)

import Express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';   
import { startNotificationConsumer } from './kafka/consumer'; 
import {notificationRoutes} from './routes/notificationRoutes';
import mongoose from 'mongoose';
dotenv.config();
mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => console.log('Notification MongoDB Connected'))
  .catch((err) => console.error(err));

startNotificationConsumer();

const PORT = process.env.PORT || 4005;
const app = Express();
app.use(cors());
app.use(Express.json());
app.use('/api/notifications',notificationRoutes);

app.listen(PORT,()=>{
    console.log(`Server Listenning at ${PORT}`);
})


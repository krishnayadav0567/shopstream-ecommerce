// TODO (You write this!):
// 1. Setup Express + cors + express.json() + GET /health
// 2. Mount paymentRoutes at /api/payments
// 3. Call initPaymentsTable() (PostgreSQL), start Kafka consumer/producer, then app.listen(PORT)


import Express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { paymentRoutes } from './routes/paymentRoutes';
import { initPaymentTable } from './models/Payment';
import {startPaymentConsumer} from './kafka/consumer';

dotenv.config();

const app = Express();
const port = process.env.PORT;

initPaymentTable();
startPaymentConsumer();
app.use(cors());
app.use(Express.json());
app.use('/api/payments', paymentRoutes);
app.listen(port, () => {
    console.log(`Server is running on port number ${port}`);
})
// TODO (You write this!):
// 1. Setup Express + cors + express.json() + GET /health
// 2. Mount orderRoutes at /api/orders
// 3. Call initOrdersTable() (PostgreSQL), connect Kafka producer & consumer, then app.listen(PORT)


import Express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import router from './routes/orderRoutes';
import { initOrdersTable } from './models/Order';
import { connectProducer } from './kafka/producer';
import { initConsumer } from './kafka/consumer';

dotenv.config();
const app = Express();

app.use(cors());
app.use(Express.json());

app.use('/api/orders', router)

const port = process.env.PORT;

initOrdersTable();
connectProducer();
initConsumer();


app.listen(port, () => {
    console.log(`Order serivice is running on the port ${port}`);
})
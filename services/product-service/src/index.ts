// TODO (You write this!):
// 1. Load dotenv, setup Express + cors + express.json()
// 2. Mount productRoutes at /api/products, add GET /health
// 3. Connect MongoDB, Redis, start Kafka consumer, then app.listen(PORT)


import Express from "express";
import cors from "cors";
import {redisConnect} from "./config/redis";
import dotenv from "dotenv";
import router  from "./routes/productRoutes";
import mongoose from "mongoose";
import {productClient} from "./kafka/consumer"



const app = Express();

dotenv.config();
mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => console.log("Product MongoDB Connected"))
  .catch((err) => console.error(err));
redisConnect().catch((err) => console.error("Redis connection error:", err));

const port =process.env.PORT ||3000;
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(Express.json())
app.use('/api/products', router);
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
productClient().catch((err) => console.error("Kafka consumer error:", err));

app.listen(port,()=>{
    console.log(`Server is running on port ${port}`)
})

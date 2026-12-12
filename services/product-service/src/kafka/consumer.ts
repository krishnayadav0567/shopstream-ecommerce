// TODO (You write this!):
// 1. Create Kafka consumer (groupId: 'product-service-group')
// 2. Subscribe to topic 'payment.completed'
// 3. When a payment succeeds, decrement product stock in MongoDB for each ordered item
// 4. Call invalidateProductCache() so Redis stays fresh!


import { Kafka } from 'kafkajs';
import Product from '../models/Product';
import dotenv from 'dotenv';
dotenv.config();


const kafka = new Kafka({
    clientId: 'product-service',
    brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
});

const consumer = kafka.consumer({
    groupId: 'product-service-group'

});

export const productClient = async () => {
    await consumer.connect();
    await consumer.subscribe({ topic: 'payment.completed', fromBeginning: true });
    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            const payload = JSON.parse(message.value?.toString() || '{}');
            console.log('Payment completed:', payload);

            const items = Array.isArray(payload.items) ? payload.items : [];
            for (const item of items) {
                if (item.productId && typeof item.quantity === 'number') {
                    await Product.updateOne(
                        { _id: item.productId },
                        { $inc: { stock: -item.quantity } }
                    );
                }
            }
            // TODO: call invalidateProductCache() once implemented in config/redis.ts
        }
    })
}



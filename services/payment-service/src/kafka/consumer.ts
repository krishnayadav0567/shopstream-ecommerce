// TODO (You write this!):
// 1. Create Kafka consumer (groupId: 'payment-service-group') & producer
// 2. Subscribe to 'order.created'
// 3. Simulate payment processing, save Payment in MongoDB
// 4. Produce 'payment.completed' event with { orderId, userId, items, amount, status: 'SUCCESS' }


import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();
import { pool } from '../models/Payment';

const kafka = new Kafka({
    clientId: 'paymentService',
    brokers: [process.env.KAFKA_BROKERS || "localhost:9092"]

})


export const consumer = kafka.consumer({
    groupId: 'paymentService',

})


export const producer = kafka.producer();

export const startPaymentConsumer = async () => {
    await consumer.connect();
    await producer.connect();

    await consumer.subscribe({
        topic: 'order.created',
        fromBeginning: true
    })

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {

            if (!message.value) return;
            const order = JSON.parse(message.value.toString());
            console.log('Order received:', order);
            await pool.query(
                'INSERT INTO payments (order_id, user_id, amount, status) VALUES ($1, $2, $3, $4)',
                [order.id, order.user_id, order.total_amount, 'SUCCESS']


            );
            await producer.send({
                topic: 'payment.completed',
                messages: [
                    {
                        value: JSON.stringify({
                            orderId: order.id,
                            userId: order.user_id,
                            items: order.items,
                            amount: order.total_amount,
                            status: 'SUCCESS',
                        }),
                    },
                ],
            });
        }


    })

}


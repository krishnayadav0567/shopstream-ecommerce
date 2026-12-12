// TODO (You write this!):
// 1. Create Kafka consumer (groupId: 'order-service-group')
// 2. Subscribe to 'payment.completed'
// 3. Update Order status in MongoDB to 'PAID' (or 'FAILED')


import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
import {pool} from '../models/Order';
dotenv.config();


const kafka = new Kafka({

    clientId: 'order-service',
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
    
})

const consumer = kafka.consumer({ groupId: 'order-service-group' });


export const paymentConsumer=async ()=>{
    await consumer.connect();
    await consumer.subscribe({topics:['payment.completed'], fromBeginning:true});
    await consumer.run({
        eachMessage: async ({topic, partition, message})=>{
          if (!message.value) return;
            const event = JSON.parse(message.value.toString());
            await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['PAID', event.orderId]);
            console.log(`Order #${event.orderId} updated to PAID`);    }
    })
}

export const initConsumer=async ()=>{
   const message= await paymentConsumer();
   

       console.log(message);
}






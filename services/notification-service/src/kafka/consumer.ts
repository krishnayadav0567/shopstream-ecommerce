// TODO (You write this!):
// 1. Create Kafka consumer (groupId: 'notification-service-group')
// 2. Subscribe to ['order.created', 'payment.completed']
// 3. Save a human-readable Notification document in MongoDB for each event

import {Kafka} from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();

const kafka = new Kafka({
    clientId: 'notification-client',
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
});

const listener = kafka.consumer({
    groupId: 'notification-service-group'
});


export const setupNotificationConsumer = async () =>{
    await listener.connect();
    await listener.subscribe({topics:['order.created','payment.completed'],fromBeginning: false});
    await listener.run({
        eachMessage: async({topic,partition,message}) =>{
            console.log({
                topic,
                partition,
                message:message.value?.toString()
            });

        }
    });
}


export const startNotificationConsumer=async()=>{
   const message=  await setupNotificationConsumer();
   console.log(message);
//    Notification.create({})
}





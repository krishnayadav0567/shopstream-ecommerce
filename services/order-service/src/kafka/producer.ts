import { Kafka } from 'kafkajs';                                 // Apache Kafka se baat karne ke liye kafkajs library
import dotenv from 'dotenv';                                       // .env file load karne ke liye

dotenv.config();                                                   // KAFKA_BROKER env variable read karta hai

const clientId = 'order-service';                                  // Kafka ko batata hai ki is service ka naam 'order-service' hai
const brokers = [process.env.KAFKA_BROKER || 'localhost:9092'];    // Kafka server ka address list (array mein kyunki prod mein multiple brokers hote hain)

// Step 1: Kafka client instance banaya (ye Kafka cluster se connection manage karta hai)
const kafka = new Kafka({
  clientId,                                                        // Service ki pehchan (logs aur Kafka UI mein dikhegi)
  brokers,                                                         // Kahan connect hona hai (localhost:9092)
});

// Step 2: Is Kafka client se ek Producer banaya (Producer = jo events/messages bhejta hai)
const producer = kafka.producer();

// Step 3: Server start hote waqt index.ts se isse 1 baar call karenge connection open karne ke liye
export const connectProducer = async () => {
  await producer.connect();                                        // Kafka broker se TCP connection open karta hai
  console.log('Kafka Producer connected');
};

// Step 4: Jab bhi naya order DB mein save ho, orderController is function ko call karega
export const publishOrderCreated = async (order: unknown) => {
  await producer.send({
    topic: 'order.created',                                        // Topic = Kafka ke andar ek channel/folder jahan order events jaate hain
    messages: [
      {
        value: JSON.stringify(order),                              // Kafka sirf string/bytes bhejta hai, isliye order object ko JSON string banaya
      },
    ],
  });
  console.log('Published order.created event to Kafka');
};

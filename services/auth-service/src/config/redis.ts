// TODO (You write this!):
// 1. Import { createClient } from 'redis'
// 2. Create redisClient using process.env.REDIS_URL || 'redis://localhost:6379'
// 3. Attach error listener: redisClient.on('error', ...)
// 4. Export connectRedis() async function and redisClient

import {createClient} from "redis";

export const redisClient = createClient({
url: process.env.REDIS_URL || "redis://localhost:6379",
})

redisClient.on('error', (err) => console.log('Redis Client Error', err));

export const redisConnect = async ()=>{
    try{
        await redisClient.connect();
        console.log('Redis Client Connected');

    }catch(err){
        console.log(err);
        process.exit(1);

    }
}



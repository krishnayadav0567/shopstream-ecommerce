// TODO (You write this!):
// 1. Connect to Redis using REDIS_URL
// 2. Export connectRedis(), redisClient, and helper invalidateProductCache()

import {createClient} from 'redis';

export const redisClient = createClient({
    url: process.env.REDIS_URL|| "redis://localhost:6379",
    
});

export const redisConnect = async ()=>{
try{
    await redisClient.connect();
    console.log("Redis Connected");
    
}
catch(error){
    console.log(error);
    process.exit(1);
}
}

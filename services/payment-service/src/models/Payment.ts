// TODO (You write this!):
// PostgreSQL Table & Query helpers using 'pg' Pool:
// 1. Create Pool using process.env.DATABASE_URL
// 2. Write initPaymentsTable() -> CREATE TABLE IF NOT EXISTS payments (
//      id SERIAL PRIMARY KEY,
//      order_id INTEGER NOT NULL,
//      user_id TEXT NOT NULL,
//      amount NUMERIC(10, 2) NOT NULL,
//      status VARCHAR(20) NOT NULL,
//      created_at TIMESTAMP DEFAULT NOW()
//    );
// 3. Export pool, IPayment interface, and initPaymentsTable()

import {Pool} from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export interface Ipayment{
    payment_id: string;
    order_id: string;
    user_id: string;
    amount: number;
    status: 'success' | 'failed' | 'pending'
    created_at: string;
}

const port = process.env.DATABASE_URL;


export const pool = new Pool({
    connectionString: port,
})


export const initPaymentTable = async ()=>{
    await pool.query(`
            CREATE TABLE IF NOT EXISTS payments(
            id SERIAL PRIMARY KEY,
            order_id VARCHAR(20) NOT NULL,
            user_id TEXT NOT NULL,
            amount numeric(10,2) NOT NULL,
            status varchar(20) NOT NULL,
            created_at TIMESTAMP DEFAULT NOW()
            );
        
    `);
    console.log('Payment table created or already exists');
}


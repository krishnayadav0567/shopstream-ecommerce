import { Pool } from 'pg';                                         // PostgreSQL driver se Pool class import
import dotenv from 'dotenv';                                       // .env file padhne ke liye

dotenv.config();                                                   // Pool banne se pehle DATABASE_URL load karta hai

// PostgreSQL Connection Pool: ek saath multiple DB queries fast chalane ke liye
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,                      // .env se postgresql://user:pass@localhost:5432/shopstream_orders
});

// TypeScript Interface: ek single ordered product ka shape
export interface IOrderItem {
  productId: string;                                               // Product ki ID (product-service se)
  name: string;                                                    // Product ka naam
  price: number;                                                   // Product ki price
  quantity: number;                                                // Kitni quantity order hui
}

// TypeScript Interface: PostgreSQL ki 'orders' table ki ek row ka shape
export interface IOrder {
  id: number;                                                      // Auto-increment order ID (1, 2, 3...)
  user_id: string;                                                 // Kis user ne order kiya
  items: IOrderItem[];                                             // Ordered items ka array
  total_amount: number;                                            // Total bill amount
  status: 'PENDING' | 'PAID' | 'FAILED';                           // Order ka current status
  created_at: Date;                                                // Order kab bana (timestamp)
}

// Table Auto-Create Function: server start hote waqt SQL table banata hai (agar pehle se na ho)
export const initOrdersTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (                            -- Agar 'orders' table nahi hai to banao
      id SERIAL PRIMARY KEY,                                       -- SERIAL = auto-increment (1,2,3..), PRIMARY KEY = unique ID
      user_id TEXT NOT NULL,                                       -- TEXT = string, NOT NULL = khali nahi chhod sakte
      items JSONB NOT NULL,                                        -- JSONB = JSON array ko binary format mein fast store karta hai
      total_amount NUMERIC(10, 2) NOT NULL,                        -- NUMERIC(10,2) = exact decimal (e.g. 9999.50) paise ke liye
      status VARCHAR(20) DEFAULT 'PENDING',                        -- VARCHAR(20) = max 20 chars, default value 'PENDING'
      created_at TIMESTAMP DEFAULT NOW()                           -- NOW() = current date & time auto-fill hoga
    );
  `);

  console.log('Orders table created or already exists');
};

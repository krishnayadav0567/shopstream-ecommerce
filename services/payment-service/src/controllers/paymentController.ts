// TODO (You write this!):
// Required imports:
// - Request, Response from 'express'
// - { pool } from '../models/Payment'



// 2. export const getPaymentByOrderId = async (req: Request, res: Response) => { ... }
//    - req.params.orderId ke liye SELECT * FROM payments WHERE order_id = $1
//    - Nahi mila to 404, mila to 200 return karein


import { pool } from '../models/Payment'
import { Request, Response } from 'express'


// 1. export const getPayments = async (req: Request, res: Response) => { ... }
//    - PostgreSQL se SELECT * FROM payments ORDER BY created_at DESC
//    - 200 status ke saath rows return karein
export const getPayments = async (req: Request, res: Response) => {

    const payments = await pool.query('SELECT * FROM payments ORDER BY created_at DESC');
    res.status(200).json({ success: true, payments: payments.rows });


}


export const getPaymentByOrderId = async (req: Request, res: Response) => {
    const payment = await pool.query('SELECT * FROM payments WHERE order_id = $1', [req.params.orderId]);
    res.status(200).json({ success: true, payment: payment.rows });
}


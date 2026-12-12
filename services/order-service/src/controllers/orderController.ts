// TODO (You write this!):
// Required imports:
// - Request, Response from 'express'
// - { pool } from '../models/Order'
// - { getProductById } from '../clients/productClient'
// - { publishOrderCreated } from '../kafka/producer'


import { Response, Request } from 'express';
import { getProductById } from '../clients/productClient';
import { pool } from '../models/Order';
import { publishOrderCreated } from '../kafka/producer';








// 1. export const createOrder = async (req: Request, res: Response) => { ... }
//    - req.body se { userId, items: [{ productId, quantity }] } lein
//    - Har item ke liye Sync REST call karein: await getProductById(item.productId)
//      check karein ki stock >= item.quantity hai, aur totalAmount calculate karein
//    - PostgreSQL mein INSERT INTO orders (user_id, items, total_amount, status) VALUES ($1, $2, $3, 'PENDING') RETURNING *
//    - Async Kafka event bhejein: await publishOrderCreated(newOrder)
//    - 201 status ke saath newOrder return karein

export const createOrder = async (req: Request, res: Response) => {
    try {

        const { userId, items } = req.body;
        console.log(userId, items);

        const product = await getProductById(items[0].productId);
        console.log(product.stock, items[0].quantity);
        if (product.stock >= items[0].quantity) {
            const totalAmount = product.price * items[0].quantity;
            const order = {
                userId: req.body.userId,
                items: req.body.items,
                totalAmount: totalAmount,
                status: "PENDING"

            }
            
           const result = await pool.query(
                'INSERT INTO orders (user_id, items, total_amount, status) VALUES ($1, $2, $3, $4) RETURNING *',
                [order.userId, JSON.stringify(order.items), order.totalAmount, order.status]
            );

            await publishOrderCreated(result.rows[0]);

            return res.status(201).json({ order: result.rows[0] });
        }
        else {
            return res.status(400).json({ message: "Insufficient stock" });
        }


    } catch (err) {

        console.log(err);
        return res.status(500).json({ err });

    }
}











// 2. export const getOrders = async (req: Request, res: Response) => { ... }
//    - PostgreSQL se SELECT * FROM orders ORDER BY created_at DESC (ya WHERE user_id = $1)
//    - 200 status ke saath rows return karein


export const getOrders = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
        return res.status(200).json({ orders: result.rows });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ err });
    }
}

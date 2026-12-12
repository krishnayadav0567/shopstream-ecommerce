// TODO (You write this!):
// 1. Import { Router } from 'express'
// 2. Import { createOrder, getOrders } from '../controllers/orderController'
// 3. Map routes:
//    - router.post('/', createOrder)
//    - router.get('/', getOrders)
// 4. Export default router



import {Router} from 'express';
import {createOrder,getOrders} from "../controllers/orderController"

const router = Router();

router.post('/', createOrder);
router.get('/', getOrders);


export default router;
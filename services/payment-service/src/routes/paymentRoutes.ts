// TODO (You write this!):
// 1. Import { Router } from 'express'
// 2. Import { getPayments, getPaymentByOrderId } from '../controllers/paymentController'
// 3. Map routes:
//    - router.get('/', getPayments)
//    - router.get('/:orderId', getPaymentByOrderId)
// 4. Export default router


import { Router } from 'express';

import {getPayments, getPaymentByOrderId} from '../controllers/paymentController';

const router = Router();

router.get('/', getPayments);
router.get('/:orderId', getPaymentByOrderId);


export const paymentRoutes = router;
// TODO (You write this!):
// 1. Import { Router } from 'express'
// 2. Import { getNotifications, markAsRead } from '../controllers/notificationController'
// 3. Map routes:
//    - router.get('/', getNotifications)
//    - router.patch('/:id/read', markAsRead)
// 4. Export default router

import {Router} from 'express';
import {getNotification, markAsRead} from '../controllers/notificationController';




const router = Router();
router.get('/',getNotification);
router.patch('/:id/read', markAsRead);


export const notificationRoutes= router;




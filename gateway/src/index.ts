// TODO (You write this!):
// 1. Setup Express + cors()
// 2. Add proxy routes using createProxyMiddleware:
//    - /api/auth -> AUTH_SERVICE_URL
//    - /api/products -> PRODUCT_SERVICE_URL
//    - /api/orders -> ORDER_SERVICE_URL (optionally verify JWT here and forward x-user-id!)
//    - /api/payments -> PAYMENT_SERVICE_URL
//    - /api/notifications -> NOTIFICATION_SERVICE_URL
// 3. Add GET /health and app.listen(PORT)

import Express from 'express';
import cors from 'cors';
import dotenv from "dotenv";
import type { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import type { Filter, Options, RequestHandler } from 'http-proxy-middleware';
dotenv.config();
const port = process.env.PORT || 4000;
const app = Express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(cors({origin:process.env.FRONTEND_URL}));
app.use((req, _res, next) => {
  console.log(`[Gateway] ${req.method} ${req.originalUrl}`);
  next();
});

app.use(createProxyMiddleware({ pathFilter: '/api/auth', target: `${process.env.AUTH_SERVICE_URL}`, changeOrigin: true }))
app.use(createProxyMiddleware({ pathFilter: '/api/products', target: `${process.env.PRODUCT_SERVICE_URL}`, changeOrigin: true }))
app.use(createProxyMiddleware({ pathFilter: '/api/orders', target: `${process.env.ORDER_SERVICE_URL}`, changeOrigin: true }))
app.use(createProxyMiddleware({ pathFilter: '/api/payments', target: `${process.env.PAYMENT_SERVICE_URL}`, changeOrigin: true }))
app.use(createProxyMiddleware({ pathFilter: '/api/notifications', target: `${process.env.NOTIFICATION_SERVICE_URL}`, changeOrigin: true }))

app.get('/health', (req, res) => {
    res.json({ message: `Gateway is running on ${port}` });
});

app.listen(port, () => {
    console.log('Gateway running on port', port);
});




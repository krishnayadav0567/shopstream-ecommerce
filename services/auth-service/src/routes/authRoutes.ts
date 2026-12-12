// TODO (You write this!):
// Implement Express Router with:
// 1. POST /register -> validate body, hash password with bcryptjs, save User, return 201
// 2. POST /login -> verify password, sign JWT (expiresIn: '1h'), store session/refresh key in Redis, return { token, user }
// 3. POST /logout -> read Bearer token, store in Redis blacklist (`blacklist:<token>`) with TTL
// 4. GET /me -> verify JWT + check Redis blacklist, return user profile


import {Router} from 'express';
import {register,login, logout, getMe} from '../controllers/authController';
const router = Router();



router.post('/register',register);
router.post('/login',login);
router.post('/logout',logout);
router.get('/me',getMe);




export default router;








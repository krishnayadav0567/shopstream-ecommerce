// TODO (You write this!):
// Required imports:
// - Request, Response from 'express'
// - bcrypt from 'bcryptjs'
// - jwt from 'jsonwebtoken'
// - User, { Register } from '../models/User'
// - { redisClient } from '../config/redis'

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { Register, Login } from '../models/User';

import { redisClient } from "../config/redis";


// 1. export const register = async (req: Request, res: Response) => { ... }
//    - req.body se { name, email, password } nikaalein (check karein ki teeno present hain, warna 400)
//    - User.findOne({ email }) se check karein ki user pehle se exist to nahi karta (agar hai to 409)
//    - await bcrypt.hash(password, 10) se passwordHash banayein
//    - await User.create({ name, email, passwordHash }) se MongoDB mein save karein
//    - 201 status ke saath { message, user: { id, name, email, role } } return karein (passwordHash mat bhejein!)

export const register = async (req: Request, res: Response) => {
    const user: Register = req.body;
    const alreadyExist = await User.findOne({ email: user.email });
    if (alreadyExist) {
        return res.status(409).send({message: 'User already exist'});
    }
    try {
        const passwordHash = await bcrypt.hash(user.password, 10);
        await User.create({ ...user, passwordHash });
        console.log("Hi THIS IS From Register");
        res.status(201).json({message: 'Registered'});
    } catch (error:any) {
        console.log("Hi THIS IS From Error",error.message);
        res.status(500).json({message: error.message});
    }
}



// 2. export const login = async (req: Request, res: Response) => { ... }
//    - req.body se { email, password } nikaalein
//    - User.findOne({ email }) se user dhoondein (nahi mila to 401)
//    - await bcrypt.compare(password, user.passwordHash) check karein (false to 401)
//    - jwt.sign({ userId: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '1h' })
//    - Redis mein session save karein: await redisClient.set(`session:${user._id}`, token, { EX: 3600 })
//    - 200 status ke saath { token, user: { id, name, email, role } } return karein

export const login = async (req: Request, res: Response) => {
    const user: Login = req.body;

    const userExist = await User.findOne({ email: user.email });
    if (!userExist) {
        return res.status(401).send({ message: "InCorrect Credentials" });
    }
    if (userExist) {
        const isMatch = await bcrypt.compare(user.password, userExist.passwordHash);
        if (!isMatch) {
            return res.status(401).send({ message: 'Incorrect Credentials' });
        }
        // jwt.sign(payload,secret,options)
        const token = jwt.sign(
            { userId: userExist._id, email: userExist.email, role: userExist.role },
            process.env.JWT_SECRET as string,
            { expiresIn: '1m' }
        );
        await redisClient.set(`session:${userExist._id}`, token, { EX: 60 });

        return res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 60 * 60 * 1000,
        }).status(200).send({
            message: 'Login Successful',
            token,
            user: {
                id: userExist._id,
                name: userExist.name,
                email: userExist.email,
                role: userExist.role
            },
        });
    }
}





// 3. export const logout = async (req: Request, res: Response) => { ... }
//    - req.headers.authorization se 'Bearer <token>' split karke token nikaalein (nahi mila to 401)
//    - Redis blacklist mein daalein: await redisClient.set(`blacklist:${token}`, 'true', { EX: 3600 })
//    - 200 status ke saath { message: 'Logged out successfully' } return karein


export const logout = async (req: Request, res: Response)=>{
   const token= req.headers.cookie?.split('token=')[1]?.split(';')[0];
    if(!token){
        return res.status(401).send("Invalid Credentials");
    }

    await redisClient.set(`blacklist:${token}`, 'true', { EX: 60 })
    
    res.clearCookie('token',{
        sameSite: 'strict',
        httpOnly: true,
        secure: true,
    }).status(200).send({message: 'Logged out successfully'});
}

// 4. export const getMe = async (req: Request, res: Response) => { ... }
//    - req.headers.authorization se token nikaalein (nahi mila to 401)
//    - Redis mein check karein: await redisClient.get(`blacklist:${token}`) (agar hai to 401 'Token expired/blacklisted')
//    - jwt.verify(token, process.env.JWT_SECRET!) se decode karein
//    - User.findById(decoded.userId).select('-passwordHash') return karein

export const getMe = async (req:Request, res:Response) => {
     const token = req.headers.cookie?.split("token=")[1]?.split(";")[0];
     if (!token) {
  return res.status(401).json({ message: 'Login Please' });
}
    try{
        const isBlocked = await redisClient.get(`blacklist:${token}`);
        if(isBlocked){
            return res.status(401).send("Token blacklisted");
        }
        const verify = jwt.verify(token, process.env.JWT_SECRET as string) as {userId: string};
        const user = await User.findById(verify.userId).select('-passwordHash');
        return res.status(200).json({user});
    }catch{
        return res.status(401).json({message: 'Invalid or expired token'});
    }
}





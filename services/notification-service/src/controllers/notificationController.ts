// TODO (You write this!):
// Required imports:
// - Request, Response from 'express'
// - Notification from '../models/Notification'

import {Request, Response} from 'express';
import Notification from '../models/Notification';

// 1. export const getNotifications = async (req: Request, res: Response) => { ... }
//    - await Notification.find().sort({ createdAt: -1 }) se newest-first fetch karein
//    - 200 status ke saath notifications return karein


export const getNotification = async(req:Request, res:Response)=>{

    const filter = req.query.userId ? { userId: String(req.query.userId) } : {};
    const notification = await Notification.find(filter).sort({ createdAt: -1 }); // ✅ Sirf `filter`!
    res.status(200).send({success:true, notification});
}

// 2. export const markAsRead = async (req: Request, res: Response) => { ... }
//    - await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true })
//    - Nahi mila to 404, mila to 200 return karein


export const markAsRead = async(req:Request, res:Response)=>{
    const userId = req.query.userId;
    try{
        const notification = await Notification.findByIdAndUpdate({userId},{read:true});
        return res.status(200).send({success:true, notification});
    } catch(err){
        return res.status(500).send({message:"Internal server error"});
    }
   
    
}
// TODO (You write this!):
// 1. Define INotification: { userId: string, orderId: string, message: string, read: boolean }
// 2. Export mongoose.model<INotification>('Notification', notificationSchema)


import mongoose , {Schema, Document} from 'mongoose';

export interface INotification extends Document{
    userId: string,
    orderId: string,
    message: string,
    read: boolean,
};


const NotificationSchema = new Schema<INotification>({
    userId:{
        type: String,
        required: true,
    },
    orderId: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    read: {
        type: Boolean,
        default: false,
    },
});


export default mongoose.model<INotification>('Notification', NotificationSchema);

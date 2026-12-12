// TODO (You write this!):
// 1. Define an IUser TypeScript interface extending mongoose.Document:
//    - name: string
//    - email: string (unique)
//    - passwordHash: string
//    - role: 'USER' | 'ADMIN'
// 2. Create userSchema with timestamps: true
// 3. Export mongoose.model<IUser>('User', userSchema)

import mongoose, { Document, Schema } from 'mongoose';

export interface Register {
    name: string,
    email: string,
    password: string,
}
export interface Login {
    email: string,
    password: string,
}



export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: 'USER' | 'ADMIN';
}

const userSchema = new Schema<IUser>({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['USER', 'ADMIN'],
        default: 'USER',
        required: true,
    }
},{timestamps:true}

)

const User = mongoose.model<IUser>('User', userSchema);
export default User;


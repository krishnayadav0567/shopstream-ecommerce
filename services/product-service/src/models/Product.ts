// TODO (You write this!):
// 1. Define IProduct interface: name, description, price (number), stock (number), category, imageUrl
// 2. Create productSchema with timestamps: true
// 3. Export mongoose.model<IProduct>('Product', productSchema)



import mongoose, {Schema, Document} from 'mongoose';

export interface Iproduct extends Document {
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    imageUrl?: string;
}

export const productSchema = new Schema<Iproduct>({
    name:{
        type: String,
        required: true,
    },
    description:{
        type: String,
        required: true,
    },
    price:{
        type: Number,
        required: true,
    },
    stock:{
        type: Number,
        required: true,
    },
    category:{
        type: String,
        required: true,
    },
    imageUrl:{
        type: String,
        required: false,
    }
},{timestamps:true});


export default mongoose.model<Iproduct>("Product", productSchema);

// TODO (You write this!):
// Required imports:
// - Request, Response from 'express'
// - Product from '../models/Product'
// - { redisClient, invalidateProductCache } from '../config/redis'

import { Request, Response } from 'express';
import Product from "../models/Product";
import { redisClient } from "../config/redis";

// 1. export const getProducts = async (req: Request, res: Response) => { ... }
//    - Cache-Aside Pattern:
//      a) Pehle Redis check karein: await redisClient.get('products:all')
//      b) Agar cache HIT hua -> JSON.parse(cached) karke return karein (200)
//      c) Agar cache MISS hua -> await Product.find() se MongoDB se laayein
//      d) Redis mein save karein: 
//      e) 200 status ke saath products return karein


export const getProducts = async (req: Request, res: Response) => {

    const cachedData = await redisClient.get('products:all');
    if (cachedData) {
        return res.status(200).json({ success: true, products: JSON.parse(cachedData) });
    } else {
        const data = await Product.find({});
        try {
            await redisClient.set('products:all', JSON.stringify(data), { EX: 60 })
            return res.status(200).json({ success: true, products: data });
        } catch (err) {
            console.log(err);
            res.status(500).json({ success: false, message: 'Failed to fetch products' });
        }
    }

}


// 2. export const getProductById = async (req: Request, res: Response) => { ... }
//    - req.params.id se await Product.findById(req.params.id) call karein
//    - Nahi mila to 404, mila to 200 return karein (order-service ise Sync REST se call karega!)




export const getProductById = async (req: Request, res: Response) => {

    const id = req.params.id;
console.log('GET /api/products/:id hit ->', id);
    const cachedData = await redisClient.get(`product:${id}`);
    if (cachedData) {
        return res.status(200).send({ data: JSON.parse(cachedData) });
    }
    else {
        const data = await Product.findById(id);

        if (!data) {
            return res.status(401).json({ message: "Kuch nhi h " });
        } else {
            await redisClient.set(`product:${id}`, JSON.stringify(data), { EX: 60 })
            return res.status(200).json({ success: true, product: data })
        }


    }
}



// 3. export const createProduct = async (req: Request, res: Response) => { ... }
//    - req.body se { name, description, price, stock, category, imageUrl } le kar Product.create(...) karein
//    - await invalidateProductCache() call karein taaki purana Redis cache delete ho jaye!
//    - 201 status ke saath naya product return karein


export const createProduct = async (req: Request, res: Response) => {

    interface ProductData {
        name: string,
        description: string,
        price: number,
        stock: number,
        category: string,
        imageUrl: string
    }

    const data: ProductData = req.body;

    const createdData= await Product.create(data);
    await redisClient.del('products:all')
    return res.status(201).json({success:true, product: createdData});



}


// 4. export const seedProducts = async (req: Request, res: Response) => { ... }
//    - 4-5 sample products Product.insertMany([...]) se insert karein
//    - await invalidateProductCache() call karein aur 201 return karein


export const seedProducts = async (req: Request, res: Response) => {
    const seedData = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear Bluetooth headphones with 30h battery life.',
    price: 4999,
    stock: 25,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x300?text=Headphones',
  },
  {
    name: 'Mechanical Gaming Keyboard',
    description: 'RGB backlit keyboard with tactile brown switches.',
    price: 3499,
    stock: 15,
    category: 'Electronics',
    imageUrl: 'https://placehold.co/400x300?text=Keyboard',
  },
  {
    name: 'Cotton Oversized T-Shirt',
    description: '100% combed cotton breathable everyday tee.',
    price: 799,
    stock: 50,
    category: 'Clothing',
    imageUrl: 'https://placehold.co/400x300?text=T-Shirt',
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: '1L insulated flask keeps water cold for 24 hours.',
    price: 999,
    stock: 40,
    category: 'Lifestyle',
    imageUrl: 'https://placehold.co/400x300?text=Bottle',
  },
  {
    name: 'USB-C Fast Laptop Charger 65W',
    description: 'Compact GaN charger compatible with MacBook and phones.',
    price: 2199,
    stock: 18,
    category: 'Accessories',
    imageUrl: 'https://placehold.co/400x300?text=Charger',
  },
];
    await Product.insertMany(seedData);
    return res.status(201).json({data: seedData, success:true, message: "All products seeded successfully"});

}


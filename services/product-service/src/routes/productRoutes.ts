// TODO (You write this!):
// 1. Import { Router } from 'express'
// 2. Import { getProducts, getProductById, createProduct, seedProducts } from '../controllers/productController'
// 3. Map routes:
//    - router.get('/', getProducts)
//    - router.get('/:id', getProductById)
//    - router.post('/', createProduct)
//    - router.post('/seed', seedProducts)
// 4. Export default router


import { Router } from "express";
import { getProducts, getProductById ,createProduct, seedProducts} from "../controllers/productController";

const router = Router();

router.get("/", getProducts);
router.get("/:id",getProductById);
router.post("/",createProduct);
router.post("/seed",seedProducts)




export default router;

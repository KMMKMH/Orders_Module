import { Router } from "express";
import { getAllProducts } from "../controllers/products.ts";


const route = Router();

route.get("/", getAllProducts);

export default route;
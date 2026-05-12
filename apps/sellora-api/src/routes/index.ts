import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { categoriesRouter } from "./categories.routes.js";
import { healthRouter } from "./health.routes.js";
import { ordersRouter } from "./orders.routes.js";
import { productsRouter } from "./products.routes.js";
import { suppliersRouter } from "./suppliers.routes.js";
import { usersRouter } from "./users.routes.js";
import { vouchersRouter } from "./vouchers.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/suppliers", suppliersRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/vouchers", vouchersRouter);

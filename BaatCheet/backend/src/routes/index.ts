import {Router} from "express";
import authRoutes from "./auth.routes";
import chatRoutes from "./chats.route";
import userRoutes from "./user.routes";

const router = Router() ;
router.use("/auth" , authRoutes) ;
router.use("/chat" , chatRoutes) ;
router.use("/user" , userRoutes) ;

export default router ; 
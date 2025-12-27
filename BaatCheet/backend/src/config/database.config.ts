import mongoose  from "mongoose"
import { Env } from "./env.config"

export const connectDatabase = async () => { 
    try {
        await mongoose.connect(Env.MONGO_URI) ;
        console.log("database loaded") ;
    }
    catch(error){
        console.log("database connection failed" , error) ;
        process.exit(1) ;
    }
};
export default connectDatabase ;
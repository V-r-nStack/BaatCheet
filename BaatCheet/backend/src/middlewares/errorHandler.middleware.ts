import { ErrorRequestHandler} from "express";
import { HTTPSTATUS } from "../config/http.config";
import { AppError } from "../utils/app-error";


export const errorHandler : ErrorRequestHandler = (
    error , req , res , next
) : any => {
    console.log(`error occured : ${req.path}  ` , error?.message || error ) ;
    if(error instanceof AppError) {
       return res.status(error.statusCode).json( {message : error.message , 
        errorCode : error.errorCode ,}) ;
    }
    

    return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
        message : "internal server error",
        error : error?.message || "something went wrong" 
    }) ;
}
import mongoose, { Document, Schema } from "mongoose";

export interface messageDocument extends Document {
    chatId: mongoose.Types.ObjectId;
    sender: mongoose.Types.ObjectId;
    content?: string;
    image?: string;
    replyTo?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
} ;

const messageSchema = new Schema<messageDocument>(
    {
        chatId :{ 
            type : Schema.Types.ObjectId , 
            required : true ,
            ref : "Chat" ,
        } ,
        sender : {
            type : Schema.Types.ObjectId ,
            requried : true , 
            ref : "User" ,
        } ,
        content : {
            type : String , 
        } ,
        image : {
            type : String ,
        },
        replyTo : {
            type : Schema.Types.ObjectId ,
            default : null ,
            ref : "Message" ,
        } ,
    } , 
    {
        timestamps : true 
    }
) ;

const MessageModel = mongoose.model<messageDocument>("Message" , messageSchema) ;

export default MessageModel ;
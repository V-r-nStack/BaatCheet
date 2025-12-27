import {z} from "zod" ;

export const sendMessageSchema = z.object({
    chatId : z.string().trim().min(1) ,
    content : z.string().trim().optional(),
    image : z.string().trim().optional(),
    replyTo : z.string().trim().optional(),
})
.refine((data) => data.content || data.image ,{
    message : "message must not be empty ",
    path : ["content"]
}) ;
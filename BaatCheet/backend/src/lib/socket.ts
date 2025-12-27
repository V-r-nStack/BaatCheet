import { Server  , Socket} from "socket.io";
import { Server as HTTPSERVER } from "http";
import { Env } from "../config/env.config";
import jwt from "jsonwebtoken";
import { validateChatParticipant } from "../services/chat.service";


let io : Server | null = null ;
const onlineUsers = new Map<string , string>() ;

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

export const initializeSocket = (httpServer : HTTPSERVER) => {
    io = new Server(httpServer , {
        cors  :{ 
            origin : Env.FRONTEND_ORIGIN ,
            methods : ["GET" , "POST" , ] ,
            credentials : true 
        }
    }); 

    
   io.use(async (socket: AuthenticatedSocket, next) => {
        try{
            const rawCookie = socket.handshake.headers.cookie ;
            if(!rawCookie) return next(new Error("unauthorized")) ;

            const token = rawCookie.split("=")?.[1]?.trim() ;
            if(!token) return next(new Error("unauthorized")) ;

            const decodedToken = jwt.verify(token, Env.JWT_SECRET ) as {
                userId: string 
            };
            if(!decodedToken) return next(new Error("unauthorized")) ;

            socket.userId = decodedToken.userId ;
            next() ;
        }
        catch(error){
            next(new Error("internal server error")) ;
        }
  });

  io.on("connection" , (socket : AuthenticatedSocket) => {
      if(!socket.userId){
          socket.disconnect(true) ;
          return ;
      }
        const userId = socket.userId! ;
        const newSocketId = socket.id ;
        console.log(newSocketId ) ;
        // register user to socket
        onlineUsers.set(userId , newSocketId) ;
        //show online users to all sockets
        io?.emit("online:users" ,   Array.from(onlineUsers.keys())) ;
        //creates a personal room for user 
        socket.join(`user:${userId}`) ;

        socket.on("chat:join" ,async (
            chatId : string , callback? : (err? : string) => void   
        ) => {
            try{
                await validateChatParticipant(chatId , userId) ;
                socket.join(`chat${chatId}`) ;
                callback?.() ;
            }
            catch(error){
                callback?.("error joining chat") ;  
            }
        }) ;

        socket.on("chat:leave" , async (chatId : string) => {
            if(chatId){
                socket.leave(`chat:${chatId}`) ;
                console.log(`user ${userId} left the room chat:${chatId}`) ;
            }
        }) ;


        socket.on("disconnect" , () => {
            if(onlineUsers.get(userId) === newSocketId) {
                if(userId ) onlineUsers.delete(userId) ;
                io?.emit("online:users" , Array.from(onlineUsers.keys()));
                console.log("socket disconnectd" , {
                    userId , newSocketId
                }) ;
            }
        }) ;

  }) ;



} ;

const getIO = ()=>{
    if(!io) throw new Error("socket io not intialized") ;
    return io ;
}

export const emitNewChatParticipant = (
    participantIds : string[] = [],
    chat : any
) => {
    const io = getIO() ;
    for(const participantId of participantIds){
        io.to(`user:${participantId}`).emit("chat:new" , chat) ;
    }
 }


export const emitNewMessageToChatRoom = (
    senderId: string ,
    chatId : string ,
    message : any 
) => {
    const io = getIO() ;
    const senderSocketId = onlineUsers.get(senderId?.toString()) ;
    if(senderSocketId){
        io.to(`chat:${chatId}`).except(`user:${senderId}`).emit("message:new" , message) ;
    }
    else{
        io.to(`chat:${chatId}`).emit("message:new" , message) ;
    }
} ;


export const emitLastMessageToParticipants = (
    participantIds : string[] = [] ,
    chatId  : string ,
    lastMessage : any
) => { 
    const io = getIO() ;
    const payload = {chatId , lastMessage} ;
    for(const participantId of participantIds ){
        io.to(`user:${participantId}`).emit("chat:update" , payload) ;
    } 
};
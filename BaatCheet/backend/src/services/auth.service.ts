import UserModel from "../models/user.model"
import { LoginSchemaType, RegisterSchemaType } from "../validators/auth.validator"
import { NotFoundException, UnauthorizedException } from "../utils/app-error";
import { compareValue } from "../utils/bcrypt";

export const registerService = async (body : RegisterSchemaType) => {
    const {email } = body ;
    const existingUser = await UserModel.findOne({email }) ;
    if(existingUser) throw new UnauthorizedException("User already exists") ;
    const newUser = new UserModel({
        ...body ,
    });
    await newUser.save() ;
    return newUser ;
} ;

export const loginService = async (body : LoginSchemaType) => {
    const {email , password} = body ;
    const user = await UserModel.findOne({email}) ;
    if(!user) throw new NotFoundException("invalid credentials") ;
    
    const hashedPassword = user.password ;
    const isvalid = compareValue(password , hashedPassword) ;
    if(!isvalid) throw new UnauthorizedException("invalid credentials") ;

    return user ; 

}
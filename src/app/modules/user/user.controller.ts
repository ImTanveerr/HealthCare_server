import catchAsync from "../../shared/catchAsync";
import { Request, Response } from "express";
import { UserService } from "./user.service";
import sendResponse from "../../shared/sendResponse";

const createPatient = catchAsync(async(req:Request,res:Response)=>{
    const result=await UserService.createPatient(req);

    sendResponse(res,{
        statusCode:201,
        success:true,

        message: "Patient crreated successfully!",
        data:result
    })
})

export const UserController = {
    createPatient
}
import { NextFunction, Request, Response } from "express"
import httpStatus from "http-status"
import config from "../../config"

const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

    let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
    let success = false;
    let message = err.message || "Something went wrong!";

    if (err.name === "PrismaClientKnownRequestError" && err.code === "P2002") {
        statusCode = httpStatus.CONFLICT;
        const fields = err.meta?.target?.join(", ") ?? "field";
        message = `${fields} already exists`;
    }

    res.status(statusCode).json({
        success,
        message,
        error: config.node_env === "development" ? err : undefined
    })
};

export default globalErrorHandler;
import { UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateToken } from "../../helper/jwtHelper";
import { prisma } from "../../shared/prisma";



const login = async (payload: {
    email: string, password: string
}) => {
    const user = await prisma.user.findUniqueOrThrow({
        where: {
            email: payload.email
        }
    })

    if (user.status !== UserStatus.ACTIVE) {
        throw new Error("User is not active");
    }

    const isCorrectPassword = await bcrypt.compare(payload.password, user.password);
    if (!isCorrectPassword) {
        throw new Error("Password is incorrect!")
    }

    const accessToken = generateToken({ email: user.email, role: user.role }, "abcd", "1h");

    const refreshToken = generateToken({ email: user.email, role: user.role }, "abcd", "90d");

    return {
        accessToken, refreshToken, needPasswordchange: user.needPasswordChange
    }

}

export const AuthService = {
    login
}
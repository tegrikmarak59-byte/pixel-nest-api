import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";

const AuthenticateUser = async(req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization").split(" ")[1];
        if(!token) {
            throw new ApiError(400, "Invalis Access Token");
        }
    
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded._id).select(
            "-password -refreshToken"
        );
    
        if(!user) {
            throw new ApiError(401, "Unauthorized Request");
        }
        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(500, error?.message || "internal server error");
    }
}

export { AuthenticateUser };
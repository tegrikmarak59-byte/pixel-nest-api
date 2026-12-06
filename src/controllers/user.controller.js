import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from '../utils/ApiResponse.js';


const register = async (req, res) => {
    const { userName, fullName, email, password } = req.body;
    if([userName, fullName, email, password].some((field) => {
        return field === "";
    })) {
        throw new ApiError(400, "All fileds are required");
    }

    const existedUser = await User.findOne({
        $or: [{ userName }, { email }]
    });

    if(existedUser) {
        throw new ApiError(409, "User with email or username already existed");
    }

    const newUser = await User.create({
        userName: userName,
        fullName: fullName,
        email: email,
        password: password
    });
    const createdUser = await User.findById(newUser._id).select(
        "-password -refreshToken"
    );
    
    if(!createdUser) {
        return res.status(500).json({
            message: "Someting went wrong while registering the user"
        });
    }
    res.status(201).json(
        new ApiResponse(201, createdUser, "Registration Successful")
    );
    
}

export { register };
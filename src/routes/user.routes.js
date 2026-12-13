import express from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { AuthenticateUser } from "../middlewares/auth.middleware.js";
const userRoute = express.Router();

import {
    register, 
    loginUser, 
    logoutUser, 
    updateTokens, 
    updatePassword, 
    updateUserNameAndFullName, 
    updateAvatar 
} from "../controllers/user.controller.js";


userRoute.route("/register").post(
    upload.single("avatar"),
    register
);

userRoute.route("/login").post(loginUser);
userRoute.route("/updateTokens").post(updateTokens);

//secure routes
userRoute.route("/logout").post(AuthenticateUser, logoutUser);
userRoute.route("/update-password").post(AuthenticateUser, updatePassword);
userRoute.route("/update-username-and-fullname").post(AuthenticateUser, updateUserNameAndFullName);
userRoute.route("/chane-avater").post(AuthenticateUser, upload.single("avatar"), updateAvatar);


export { userRoute };



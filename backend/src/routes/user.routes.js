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
    updateAvatar,
    getUserFollowers,
    getUserFollowing,
    getUserProfileDetails,
    getMyPosts,
} from "../controllers/user.controller.js";

//public routes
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
userRoute.route("/update-avater").post(AuthenticateUser, upload.single("avatar"), updateAvatar);
userRoute.route("/get-user-followers").get(AuthenticateUser, getUserFollowers);
userRoute.route("/get-user-following").get(AuthenticateUser, getUserFollowing);
userRoute.route("/get-user-profile-details").get(AuthenticateUser, getUserProfileDetails);
userRoute.route("/get-my-posts").get(AuthenticateUser, getMyPosts);


export { userRoute };



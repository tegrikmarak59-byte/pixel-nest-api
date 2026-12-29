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
    getMyProfile
} from "../controllers/user.controller.js";

//public routes
userRoute.route("/register").post(
    upload.single("avatar"),
    register
);

userRoute.route("/login").post(loginUser);
userRoute.route("/refresh-token").post(updateTokens);
userRoute.route("/profile").get(getUserProfileDetails);
userRoute.route("/:id/followers").get(AuthenticateUser, getUserFollowers);
userRoute.route("/:id/following").get(AuthenticateUser, getUserFollowing);



//secure routes
userRoute.route("/logout").post(AuthenticateUser, logoutUser);
userRoute.route("/password").patch(AuthenticateUser, updatePassword);
userRoute.route("/profile").patch(AuthenticateUser, updateUserNameAndFullName);
userRoute.route("/update-avater").patch(AuthenticateUser, upload.single("avatar"), updateAvatar);
userRoute.route("/me").get(AuthenticateUser, getMyProfile);
userRoute.route("/me/posts").get(AuthenticateUser, getMyPosts);


export { userRoute };



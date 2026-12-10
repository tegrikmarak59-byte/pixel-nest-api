import express from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { register, loginUser, logoutUser, updateTokens, updatePassword, updateUserNameAndFullName, updateAvatar } from "../controllers/user.controller.js";
import { AuthenticateUser } from "../middlewares/auth.middleware.js";
const userRoute = express.Router();


userRoute.route("/register").post(
    upload.single("avatar"),
    register
);

userRoute.route("/login").post(loginUser);
userRoute.route("/updateTokens").post(updateTokens);

//secure routes
userRoute.route("/logout").post(AuthenticateUser, logoutUser);
userRoute.route("/changePassword").post(AuthenticateUser, updatePassword);
userRoute.route("/chaneUserNameAndFullName").post(AuthenticateUser, updateUserNameAndFullName);
userRoute.route("/chaneAvater").post(AuthenticateUser, upload.single("avatar"), updateAvatar);


export { userRoute };



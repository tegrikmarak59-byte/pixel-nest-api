import express from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { register, loginUser, logoutUser } from "../controllers/user.controller.js";
import { AuthenticateUser } from "../middlewares/auth.middleware.js";
const userRoute = express.Router();


userRoute.route("/register").post(
    upload.single("avatar"),
    register
);

userRoute.route("/login").post(loginUser);
userRoute.route("/logout").post(AuthenticateUser, logoutUser);

export { userRoute };



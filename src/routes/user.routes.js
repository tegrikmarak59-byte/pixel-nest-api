import express from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { register } from "../controllers/user.controller.js";
const userRoute = express.Router();


userRoute.route("/user").post(
    upload.single("avatar"),
    register
);


export { userRoute }



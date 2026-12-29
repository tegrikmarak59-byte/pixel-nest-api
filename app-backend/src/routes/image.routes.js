import express from 'express';
import { AuthenticateUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

import {
    getImagesByCategory,
    getImageCategorise,
    exploreImage,
    getUserPosts,
    deleteImage,
    uploadImage,
    getImageById,
    getImageLikes
} from "../controllers/user.controller.js"

const imageRoute = express.Router();

//public routes
imageRoute.route("/categories/:id").get(getImagesByCategory);
imageRoute.route("/categories").get(getImageCategorise);
imageRoute.route("/explore").get(exploreImage);
imageRoute.route("/user/:userId").get(getUserPosts);
imageRoute.route("/:id").get(getImageById);
imageRoute.route("/:id/like").get(getImageLikes);


//secure routes
imageRoute.route("/:id").delete(AuthenticateUser, deleteImage);
imageRoute.route("/").post(AuthenticateUser, upload.single("post"), uploadImage);

export { imageRoute };

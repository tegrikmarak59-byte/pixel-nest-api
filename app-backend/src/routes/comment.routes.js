import {
    makeComment,
    deleteComment,
    getImageComments,
} from "../controllers/user.controller.js";

import express from 'express';
import { AuthenticateUser } from "../middlewares/auth.middleware.js";


const commentRoute = express.Router();

//public routes
commentRoute.route("/image/:id").get(getImageComments);

//secure routes
commentRoute.route("/").post(AuthenticateUser, makeComment);
commentRoute.route("/:id").delete(AuthenticateUser, deleteComment);

export { commentRoute };
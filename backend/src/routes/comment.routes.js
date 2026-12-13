import {
    makeComment,
    deleteComment,
    getImageComments,
} from "../controllers/user.controller.js";

import express from 'express';
import { AuthenticateUser } from "../middlewares/auth.middleware.js";


const commentRoute = express.Router();

//secure routes
commentRoute.route("/").post(AuthenticateUser, makeComment);
commentRoute.route("/image").get(AuthenticateUser, getImageComments);
commentRoute.route("/:id").delete(AuthenticateUser, deleteComment);

export { commentRoute };
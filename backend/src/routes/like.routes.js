import {
    likeImage,
    unlikeImage
} from "../controllers/user.controller.js";

import express from 'express';
import { AuthenticateUser } from "../middlewares/auth.middleware.js";


const likeRoute = express.Router();


//secure routes
likeRoute.route("/:id").post(AuthenticateUser, likeImage);
likeRoute.route("/:id").delete(AuthenticateUser, unlikeImage);


export { likeRoute };


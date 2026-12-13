import express from "express";
import { AuthenticateUser } from "../middlewares/auth.middleware.js";
const followRoute = express.Router();

import {
    followUser,
    unfollowUser
} from "../controllers/user.controller.js";

//secure route
followRoute.route("/:id").post(AuthenticateUser, followUser);
followRoute.route("/:id").delete(AuthenticateUser, unfollowUser);

export { followRoute };

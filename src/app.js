import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { userRoute } from "./routes/user.routes.js";
import { commentRoute } from "./routes/comment.routes.js";
import { followRoute } from "./routes/follow.routes.js";
import { imageRoute } from "./routes/image.routes.js";
import { likeRoute } from "./routes/like.routes.js";

const app = express();
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded());
app.use(express.static("public"));
app.use(cookieParser());

app.use('/user', userRoute);
app.use('/comment', commentRoute);
app.use('/follow', followRoute);
app.use('/image', imageRoute);
app.use('/like', likeRoute);


export { app };
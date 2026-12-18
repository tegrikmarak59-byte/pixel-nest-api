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
    origin: process.env.CORS_ORIGIN.split(",").map((url) => url.trim()),
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded());
app.use(express.static("public"));
app.use(cookieParser());

app.use('/api/v1/user', userRoute);
app.use('/api/v1/comment', commentRoute);
app.use('/api/v1/follow', followRoute);
app.use('/api/v1/image', imageRoute);
app.use('/api/v1/like', likeRoute);


export { app };
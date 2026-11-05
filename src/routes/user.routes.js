import express from "express";
const userRoute = express.Router();

userRoute.route("/user").get((req, res) => {
    return res.status(200).json({
        message: "Hello User!"
    });
});


export { userRoute }



import dotenv from "dotenv";
import { connectDb } from "./src/db/index.js";
import { app } from "./app.js";

dotenv.config({
    path: "./.env"
});

connectDb()
.then(() => {
    app.listen(process.env.PORT, () => {
        console.log(`Server running at Port: ${process.env.PORT}`);
    });
    app.on("error", () => {
        console.log("ERROR: ", error);
        throw error
    });
})
.catch((error) => {
    console.log("MONGODB CONNECTION FAILED: ", error);
});
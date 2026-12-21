import express from "express";
import promptHandlerService from "./service/index.ts";
import dotenv from "dotenv";
// @ts-ignore: Add @types/cors to provide declarations for this package.
import cors from "cors";




dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
cors(app); // Apply CORS middleware to the Express app


app.use(express.json());

app.route("/api/chat").get(promptHandlerService).post(promptHandlerService);

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
}); 
import express from "express";
import cors from "cors";
import { config } from "./config.js";
import quaderniStaticRoutes from "./routes/quaderniStatic.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/quaderni-static", quaderniStaticRoutes);

app.listen(config.port, () => {
  console.log(`Backend Quaderni (statico) in ascolto su http://localhost:${config.port}`);
});

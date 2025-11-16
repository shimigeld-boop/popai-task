import express from "express";
import cors from "cors";
import callsRouter from "./routes/calls.routes";
import { config } from "./config/config";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();

// Middleware
app.use(cors({
  exposedHeaders: config.cors.exposedHeaders
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'calls-service', version: '1.0.0' });
});

// API Routes
app.use("/api/calls", callsRouter);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;

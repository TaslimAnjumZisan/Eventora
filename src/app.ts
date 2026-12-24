
import express from "express";
import globalErrorHandler from "./middleware/error.middleware.js";
import authRoute from "./modules/auth/auth.route.js";
import eventRoute from "./modules/event/event.route.js";
import bookingRoute from "./modules/booking/booking.route.js";

const app = express();

app.use(express.json());
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req, res) => {
    res.send("Welcome to Eventora!");
});

app.use(globalErrorHandler);

export default app;

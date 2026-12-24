
import { Router } from "express";

import { bookingController } from "./booking.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import { USER_ROLE } from "../../types/index.js";

const router = Router();

router.use(
    authMiddleware,
    authorize(
        USER_ROLE.ATTENDEE,
        USER_ROLE.ORGANIZER
    )
);

router.post(
    "/",
    bookingController.createBooking
);

router.get(
    "/",
    bookingController.getMyBookings
);

router.patch(
    "/:id/cancel",
    bookingController.cancelBooking
);

export default router;

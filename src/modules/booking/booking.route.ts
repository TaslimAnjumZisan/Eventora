
import { Router } from "express";

import { bookingController } from "./booking.controller";
import authMiddleware from "../../middleware/auth.middleware";
import authorize from "../../middleware/authorize.middleware";
import { USER_ROLE } from "../../types";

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

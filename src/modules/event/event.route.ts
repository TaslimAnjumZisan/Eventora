
import { Router } from "express";

import { eventController } from "./event.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import { USER_ROLE } from "../../types/index.js";

const router = Router();

router.post(
    "/",
    authMiddleware,
    authorize(USER_ROLE.ORGANIZER),
    eventController.createEvent
);

router.get(
    "/",
    eventController.getAllEvents
);

router.get(
    "/:id",
    eventController.getSingleEvent
);

router.patch(
    "/:id",
    authMiddleware,
    authorize(USER_ROLE.ORGANIZER),
    eventController.updateEvent
);

router.delete(
    "/:id",
    authMiddleware,
    authorize(USER_ROLE.ORGANIZER),
    eventController.deleteEvent
);

export default router;

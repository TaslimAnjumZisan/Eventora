
import { Router } from "express";

import { eventController } from "./event.controller";
import authMiddleware from "../../middleware/auth.middleware";
import authorize from "../../middleware/authorize.middleware";
import { USER_ROLE } from "../../types";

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

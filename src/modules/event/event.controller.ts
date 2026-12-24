
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { eventService } from "./event.service.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../utils/appError.js";

import type {
    TCreateEvent,
    TUpdateEvent
} from "./interfaces/event.interface.js";

const getEventId = (
    id: string | string[] | undefined
): number => {
    if (typeof id !== "string") {
        throw new AppError(400, "Invalid event ID");
    }

    const eventId = Number(id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid event ID");
    }

    return eventId;
};

const validateEventPayload = (
    body: unknown,
    isUpdate = false
): TCreateEvent | TUpdateEvent => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        throw new AppError(400, "Invalid event data");
    }

    const data = body as Record<string, unknown>;

    const allowedFields = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "price"
    ];

    const keys = Object.keys(data);

    if (keys.some((key) => !allowedFields.includes(key))) {
        throw new AppError(
            400,
            "Invalid event field provided"
        );
    }

    if (isUpdate && keys.length === 0) {
        throw new AppError(
            400,
            "At least one field is required to update"
        );
    }

    if (!isUpdate) {
        for (const field of allowedFields) {
            if (data[field] === undefined) {
                throw new AppError(
                    400,
                    `${field} is required`
                );
            }
        }
    }

    const stringFields = [
        "title",
        "description",
        "category",
        "location"
    ];

    for (const field of stringFields) {
        if (data[field] !== undefined) {
            if (
                typeof data[field] !== "string" ||
                data[field].trim() === ""
            ) {
                throw new AppError(
                    400,
                    `${field} must be a non-empty string`
                );
            }
        }
    }

    if (data.date !== undefined) {
        if (
            typeof data.date !== "string" ||
            Number.isNaN(Date.parse(data.date))
        ) {
            throw new AppError(
                400,
                "Invalid event date"
            );
        }
    }

    if (data.total_seats !== undefined) {
        if (
            typeof data.total_seats !== "number" ||
            !Number.isInteger(data.total_seats) ||
            data.total_seats <= 0
        ) {
            throw new AppError(
                400,
                "total_seats must be a positive integer"
            );
        }
    }

    if (data.price !== undefined) {
        if (
            typeof data.price !== "number" ||
            !Number.isFinite(data.price) ||
            data.price < 0
        ) {
            throw new AppError(
                400,
                "price must be a non-negative number"
            );
        }
    }

    return data as TCreateEvent | TUpdateEvent;
};

const createEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const payload = validateEventPayload(
            req.body
        ) as TCreateEvent;

        const result = await eventService.createEventIntoDB(
            payload,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const getAllEvents = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const search =
            typeof req.query.search === "string"
                ? req.query.search
                : undefined;

        const result = await eventService.getAllEventsFromDB(
            search
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const getSingleEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = getEventId(req.params.id);

        const result = await eventService.getSingleEventFromDB(
            id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const updateEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = getEventId(req.params.id);

        const payload = validateEventPayload(
            req.body,
            true
        ) as TUpdateEvent;

        const result = await eventService.updateEventIntoDB(
            id,
            req.user!.id,
            payload
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const deleteEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = getEventId(req.params.id);

        await eventService.deleteEventFromDB(
            id,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        });

    } catch (error) {
        next(error);
    }
};

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
};

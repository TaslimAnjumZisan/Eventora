
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { bookingService } from "./booking.service.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../utils/appError.js";
import type { TCreateBooking } from "./interfaces/booking.interface.js";

const getBookingId = (
    id: string | string[] | undefined
): number => {
    if (typeof id !== "string") {
        throw new AppError(400, "Invalid booking ID");
    }

    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new AppError(400, "Invalid booking ID");
    }

    return bookingId;
};

const validateBookingPayload = (
    body: unknown
): TCreateBooking => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        throw new AppError(400, "Invalid booking data");
    }

    const data = body as Record<string, unknown>;

    const allowedFields = [
        "event_id",
        "tickets_booked"
    ];

    const keys = Object.keys(data);

    if (
        keys.some((key) => !allowedFields.includes(key))
    ) {
        throw new AppError(
            400,
            "Invalid booking field provided"
        );
    }

    if (
        data.event_id === undefined ||
        data.tickets_booked === undefined
    ) {
        throw new AppError(
            400,
            "event_id and tickets_booked are required"
        );
    }

    if (
        typeof data.event_id !== "number" ||
        !Number.isInteger(data.event_id) ||
        data.event_id <= 0
    ) {
        throw new AppError(
            400,
            "event_id must be a positive integer"
        );
    }

    if (
        typeof data.tickets_booked !== "number" ||
        !Number.isInteger(data.tickets_booked) ||
        data.tickets_booked <= 0
    ) {
        throw new AppError(
            400,
            "tickets_booked must be a positive integer"
        );
    }

    return data as TCreateBooking;
};

const createBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const payload = validateBookingPayload(req.body);

        const result = await bookingService.createBookingIntoDB(
            payload,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Booking created successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const getMyBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await bookingService.getMyBookingsFromDB(
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

const cancelBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = getBookingId(req.params.id);

        const result = await bookingService.cancelBookingFromDB(
            id,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
};

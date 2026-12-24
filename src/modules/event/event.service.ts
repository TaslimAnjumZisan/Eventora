
import { pool } from "../../config/db.js";
import AppError from "../../utils/appError.js";
import type {
    TCreateEvent,
    TUpdateEvent
} from "./interfaces/event.interface.js";

const createEventIntoDB = async (
    payload: TCreateEvent,
    organizerId: number
) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    const result = await pool.query(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizerId
        ]
    );

    return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
    let query = "SELECT * FROM events";
    const values: string[] = [];

    if (search) {
        query += ` WHERE title ILIKE $1 OR description ILIKE $1`;
        values.push(`%${search}%`);
    }

    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, values);

    return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
    const result = await pool.query(
        `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.id = $1`,
        [id]
    );

    if (result.rows.length === 0) {
        throw new AppError(404, "Event not found");
    }

    return result.rows[0];
};

const updateEventIntoDB = async (
    id: number,
    organizerId: number,
    payload: TUpdateEvent
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        if (eventResult.rows[0].organizer_id !== organizerId) {
            throw new AppError(
                403,
                "You can only update your own events"
            );
        }

        const fields: (keyof TUpdateEvent)[] = [
            "title",
            "description",
            "category",
            "date",
            "location",
            "total_seats",
            "price"
        ];

        const values: (string | number)[] = [id];
        const setClauses: string[] = [];

        for (const field of fields) {
            const value = payload[field];

            if (value !== undefined) {
                values.push(value);
                setClauses.push(
                    `${field} = $${values.length}`
                );
            }
        }

        if (payload.total_seats !== undefined) {
            const bookingResult = await client.query(
                `SELECT COALESCE(
                    SUM(tickets_booked), 0
                ) AS sold_seats
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'`,
                [id]
            );

            const soldSeats = Number(
                bookingResult.rows[0].sold_seats
            );

            if (payload.total_seats < soldSeats) {
                throw new AppError(
                    400,
                    "Total seats cannot be less than confirmed booked seats"
                );
            }

            const availableSeats =
                payload.total_seats - soldSeats;

            values.push(availableSeats);

            setClauses.push(
                `available_seats = $${values.length}`
            );
        }

        setClauses.push("updated_at = NOW()");

        const result = await client.query(
            `UPDATE events
             SET ${setClauses.join(", ")}
             WHERE id = $1
             RETURNING *`,
            values
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

const deleteEventFromDB = async (
    id: number,
    organizerId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT id, organizer_id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        if (eventResult.rows[0].organizer_id !== organizerId) {
            throw new AppError(
                403,
                "You can only delete your own events"
            );
        }

        const bookingResult = await client.query(
            `SELECT COUNT(*) AS total
             FROM bookings
             WHERE event_id = $1
             AND status = 'confirmed'`,
            [id]
        );

        const confirmedBookings = Number(
            bookingResult.rows[0].total
        );

        if (confirmedBookings > 0) {
            throw new AppError(
                400,
                "Cannot delete event with confirmed bookings"
            );
        }

        await client.query(
            "DELETE FROM events WHERE id = $1",
            [id]
        );

        await client.query("COMMIT");

        return null;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB
};

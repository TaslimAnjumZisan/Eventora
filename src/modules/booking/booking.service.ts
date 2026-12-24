
import { pool } from "../../config/db.js";
import AppError from "../../utils/appError.js";
import type { TCreateBooking } from "./interfaces/booking.interface.js";

const createBookingIntoDB = async (
    payload: TCreateBooking,
    attendeeId: number
) => {
    const { event_id, tickets_booked } = payload;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT *
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (event.organizer_id === attendeeId) {
            throw new AppError(
                403,
                "Organizer cannot book their own event"
            );
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(
                400,
                "Cannot book a past event"
            );
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError(
                400,
                "Not enough available seats"
            );
        }

        const totalPrice = (
            Number(event.price) * tickets_booked
        ).toFixed(2);

        const bookingResult = await client.query(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4, 'confirmed')
            RETURNING *`,
            [
                event_id,
                attendeeId,
                tickets_booked,
                totalPrice
            ]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

const getMyBookingsFromDB = async (attendeeId: number) => {
    const result = await pool.query(
        `SELECT
            b.*,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.attendee_id = $1
         ORDER BY b.created_at DESC`,
        [attendeeId]
    );

    return result.rows;
};

const cancelBookingFromDB = async (
    id: number,
    attendeeId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const bookingResult = await client.query(
            `SELECT
                b.*,
                e.date AS event_date
             FROM bookings b
             JOIN events e ON b.event_id = e.id
             WHERE b.id = $1
             FOR UPDATE OF b`,
            [id]
        );

        if (bookingResult.rows.length === 0) {
            throw new AppError(404, "Booking not found");
        }

        const booking = bookingResult.rows[0];

        if (booking.attendee_id !== attendeeId) {
            throw new AppError(
                403,
                "You can only cancel your own bookings"
            );
        }

        if (booking.status === "cancelled") {
            throw new AppError(
                409,
                "Booking is already cancelled"
            );
        }

        if (new Date(booking.event_date).getTime() <= Date.now()) {
            throw new AppError(
                400,
                "Cannot cancel booking after the event has started"
            );
        }

        await client.query(
            `SELECT id
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [booking.event_id]
        );

        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = NOW()
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

export const bookingService = {
    createBookingIntoDB,
    getMyBookingsFromDB,
    cancelBookingFromDB
};

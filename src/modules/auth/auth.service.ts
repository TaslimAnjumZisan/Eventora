
import { pool } from "../../config/db.js";
import AppError from "../../utils/appError.js";
import bcrypt from "bcrypt";
import type { TCreateUser } from "./interfaces/user.interface.js";
import type { TLoginUser } from "./interfaces/user.interface.js";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config/env.js";

const createUserIntoDB = async (payload: TCreateUser) => {
    const { name, email, password, role = "attendee" } = payload;

    // Check existing user
    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError(409, "Email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
};


const loginUserFromDB = async (payload: TLoginUser) => {
    const { email, password } = payload;

    // Find user by email
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );

    if (result.rows.length === 0) {
        throw new AppError(401, "Invalid email or password");
    }

    const user = result.rows[0];

    // Compare password
    const isPasswordMatched = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordMatched) {
        throw new AppError(401, "Invalid email or password");
    }

    // JWT options
const jwtOptions: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
};

// Generate JWT
const token = jwt.sign(
    {
        id: user.id,
        role: user.role,
    },
    config.jwt_secret,
    jwtOptions
);

    // Return token and user information
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};


export const authService = {
    createUserIntoDB,
    loginUserFromDB,
};

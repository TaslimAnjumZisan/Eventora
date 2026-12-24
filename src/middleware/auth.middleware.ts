import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import AppError from "../utils/appError.js";
import { USER_ROLE, type Roles } from "../types/index.js";

const isValidRole = (role: unknown): role is Roles => {
    return Object.values(USER_ROLE).some((value) => value === role);
};

const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next(new AppError(401, "You are not authorized"));
    }

    let token = authHeader;

    if (/^Bearer\s/i.test(authHeader)) {
        const parts = authHeader.split(/\s+/);

        if (parts.length !== 2 || !parts[1]) {
            return next(new AppError(401, "You are not authorized"));
        }

        token = parts[1];
    } else if (/\s/.test(authHeader)) {
        return next(new AppError(401, "You are not authorized"));
    }

    try {
        const decoded = jwt.verify(token, config.jwt_secret);

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number" ||
            !isValidRole(decoded.role)
        ) {
            throw new AppError(401, "You are not authorized");
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        next(new AppError(401, "You are not authorized"));
    }
};

export default authMiddleware;
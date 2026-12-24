import type { Roles } from "../index.js";

export {};

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                role: Roles;
            };
        }
    }
}
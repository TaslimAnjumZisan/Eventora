import type { Roles } from "../index";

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
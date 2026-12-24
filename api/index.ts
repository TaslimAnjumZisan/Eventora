import type { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app.js";
import { initDb } from "../src/db/index.js";

let dbInitPromise: Promise<void> | undefined;

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    try {
        dbInitPromise ??= initDb();
        await dbInitPromise;

        return app(req as any, res as any);
    } catch (error) {
        dbInitPromise = undefined;
        console.error("Vercel function error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
}

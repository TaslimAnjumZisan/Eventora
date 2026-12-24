import {Pool} from "pg";
import config from "./env.js";

export const pool = new Pool({
    connectionString: config.database_url,
});

export const testConnection = async () => {
    try {
        await pool.query("SELECT 1");
        console.log("Database connected successfully!");
    } catch (error) {
        console.log("Database connection failed:", error);
    }
};
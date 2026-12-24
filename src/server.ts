
import app from "./app.js";
import { initDb } from "./db/index.js";
import config from "./config/env.js";

const startServer = async () => {
    try {
        await initDb();

        const PORT = config.port;

        app.listen(PORT, () => {
            console.log(`Eventora server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

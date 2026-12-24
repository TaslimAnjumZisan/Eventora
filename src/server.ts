
import app from "./app";
import { initDb } from "./db";
import config from "./config/env";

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

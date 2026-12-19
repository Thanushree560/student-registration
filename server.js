let connectionPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        })
        .then(() => {
            console.log("MongoDB Atlas Connected");
        })
        .catch(error => {
            console.error("MongoDB Connection Error:", error.message);
            throw error;
        })
        .finally(() => {
            connectionPromise = null;
        });
    }

    await connectionPromise;

    if (mongoose.connection.readyState !== 1) {
        throw new Error("MongoDB connection is not ready");
    }
}

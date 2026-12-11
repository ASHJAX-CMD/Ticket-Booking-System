// Runs once per test file (jest: setupFilesAfterEnv)
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1d";

const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const os = require("os");

let mongod;

// beforeAll(async () => {
//   mongod = await MongoMemoryServer.create();
//   await mongoose.connect(mongod.getUri());
//   // Build unique indexes before tests run, otherwise duplicate inserts can slip through
//   await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
// }, 30000);

beforeAll(async () => {
    console.log("1. Starting MongoDB");

    mongod = await MongoMemoryServer.create();

    console.log("2. MongoDB started:", mongod.getUri());

    console.log("3. Connecting default Mongoose connection");

    try {
        await mongoose.connect(mongod.getUri(), {
            serverSelectionTimeoutMS: 5000,
            runtimeAdapters: { os: os },
        });

        console.log("4. Connected:", mongoose.connection.readyState);

        console.log("Models:", Object.keys(mongoose.models));

        await Promise.all(
            Object.values(mongoose.models).map((model) => model.init())
        );

        console.log("5. Models initialized");
    } catch (error) {
        console.error("MONGOOSE CONNECTION ERROR:", error);
        throw error;
    }
}, 30000);

afterEach(async () => {
    for (const key in mongoose.connection.collections) {
        await mongoose.connection.collections[key].deleteMany({});
    }
}, 30000);

afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
}, 30000);
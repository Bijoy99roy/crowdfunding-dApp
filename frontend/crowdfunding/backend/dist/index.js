"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const redis_1 = require("redis");
const path_1 = __importDefault(require("path"));
require("dotenv").config();
const redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL || "redis://localhost:6379",
});
redisClient.on("error", (err) => console.error("Redis Client Error", err));
redisClient.connect();
const LATEST_ID_KEY = "latestId";
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, "../../dist")));
// {*splat} needs to be added since it is a express v5 else it breaks
app.get("/{*splat}", (req, res) => {
    res.sendFile(path_1.default.join(__dirname, "../../dist", "index.html"));
});
app.get("/healthcheck", (req, res) => {
    res.json({
        message: "Live",
    });
});
app.post("/increment", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const latestId = yield redisClient.incr(LATEST_ID_KEY);
        res.json({ latestId });
    }
    catch (err) {
        res.status(500).json({ error: "Failed to increment ID" });
    }
}));
app.listen(3000, () => console.log("Server running on 3000"));

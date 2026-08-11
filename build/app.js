"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const db_1 = __importDefault(require("./config/db"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = require("body-parser");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const morgan_1 = __importDefault(require("morgan"));
const index_1 = __importDefault(require("./router/index"));
require("./config/mqtt");
const app = (0, express_1.default)();
//Cors Policy
app.use((0, cors_1.default)({
    origin: "*",
}));
const PORT = process.env.PORT || 5000;
(0, db_1.default)();
//rate limiter
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 2500, // limit each IP to 4 requests per windowMs
});
app.set("trust proxy", 1);
app.use(limiter);
app.use((0, body_parser_1.json)());
// app.use(cors({ origin: "*" }));
app.use((0, body_parser_1.urlencoded)({ extended: true }));
app.use((0, morgan_1.default)("dev"));
app.use("/", index_1.default);
exports.default = app;

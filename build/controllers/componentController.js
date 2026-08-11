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
exports.grid_monitor = exports.getLogsForGraph = exports.getActiveComponents = exports.add_nanogrid_component = exports.add_nanogrid = exports.add_type = exports.add_component = void 0;
const components_1 = __importDefault(require("../models/components"));
const nanogrids_1 = __importDefault(require("../models/nanogrids"));
const types_1 = __importDefault(require("../models/types"));
const metrics_1 = require("../models/metrics");
const moment_timezone_1 = __importDefault(require("moment-timezone"));
const add_component = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var { componentID, name, type, latitude, longitude, capacity, properties } = req.body;
        componentID = componentID.toUpperCase();
        const existingComponent = yield components_1.default.findOne({
            $or: [{ componentID: componentID }, { name: name }],
        });
        if (existingComponent) {
            return res.status(400).json({
                success: false,
                message: "component already exists",
            });
        }
        type = type.toLowerCase();
        const typeid = yield types_1.default.findOne({ name: type });
        const data = yield components_1.default.create({
            componentID: componentID,
            name: name,
            type: typeid === null || typeid === void 0 ? void 0 : typeid._id,
            latitude: latitude,
            longitude: longitude,
            capacity: capacity,
            properties: properties,
        });
        res.status(200).json({
            success: true,
            message: "component added successfully",
            data: data !== null && data !== void 0 ? data : {},
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.add_component = add_component;
const add_type = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, source_type } = req.body;
        const data = yield types_1.default.create({
            name: name.toLowerCase(),
            source_type: source_type,
        });
        return res.status(200).json({
            success: true,
            message: "type added successfully",
            data: data,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.add_type = add_type;
const add_nanogrid = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { nanogridID, name, components } = req.body;
        const existingNanogrid = yield nanogrids_1.default.findOne({
            $or: [{ nanogridID: nanogridID }, { name: name }],
        });
        if (existingNanogrid) {
            return res.status(400).json({
                success: false,
                message: "nanogrid already exists",
            });
        }
        const data = yield nanogrids_1.default.create({
            nanogridID: nanogridID,
            name: name,
            components: components,
        });
        return res.status(200).json({
            success: true,
            message: "nanogrid added successfully",
            data: data,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.add_nanogrid = add_nanogrid;
const add_nanogrid_component = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, components } = req.body;
        const existingNanogrid = yield nanogrids_1.default.findOne({ name: name });
        if (!existingNanogrid) {
            return res.status(404).json({
                success: false,
                message: "Nanogrid not found",
            });
        }
        const updatedComponents = [...components, ...existingNanogrid.components];
        existingNanogrid.components = updatedComponents;
        const updatedNanogrid = yield existingNanogrid.save();
        return res.status(200).json({
            success: true,
            message: "Component added successfully",
            data: updatedNanogrid,
        });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.add_nanogrid_component = add_nanogrid_component;
const getActiveComponents = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const type = req.params.type;
        const pipeline = [
            {
                $lookup: {
                    from: "types",
                    localField: "type",
                    foreignField: "_id",
                    as: "typeInfo",
                },
            },
            {
                $unwind: "$typeInfo",
            },
            {
                $match: {
                    "typeInfo.source_type": type,
                },
            },
            {
                $project: {
                    componentID: 1,
                    name: 1,
                    latitude: 1,
                    longitude: 1,
                    capacity: 1,
                    properties: 1,
                    type: "$typeInfo.name",
                },
            },
        ];
        const result = yield components_1.default.aggregate(pipeline);
        return res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.getActiveComponents = getActiveComponents;
const getLogsForGraph = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const today = (0, moment_timezone_1.default)().tz("Asia/Kolkata").toDate();
        today.setHours(today.getHours() + 5);
        today.setMinutes(today.getMinutes() + 30);
        const pipeline = [
            {
                $match: {
                    from: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Within the last 24 hours
                },
            },
            {
                $lookup: {
                    from: "components",
                    localField: "componentID",
                    foreignField: "componentID",
                    as: "component",
                },
            },
            {
                $unwind: "$component",
            },
            {
                $lookup: {
                    from: "types",
                    localField: "component.type",
                    foreignField: "_id",
                    as: "type",
                },
            },
            {
                $unwind: "$type",
            },
            {
                $addFields: {
                    hour: { $hour: "$from" },
                },
            },
            {
                $group: {
                    _id: {
                        type: "$type.name",
                        hour: "$hour",
                    },
                    totalPower: {
                        $sum: {
                            $cond: {
                                if: { $eq: ["$type.source_type", "input"] },
                                then: "$value",
                                else: 0,
                            },
                        },
                    },
                    logs: { $push: "$$ROOT" },
                },
            },
            {
                $group: {
                    _id: "$_id.type",
                    hourlyData: {
                        $push: {
                            hour: "$_id.hour",
                            totalPower: "$totalPower",
                            logs: "$logs",
                        },
                    },
                    totalPower: { $sum: "$totalPower" },
                },
            },
            {
                $project: {
                    _id: 0,
                    type: "$_id",
                    totalPower: 1,
                    hourlyData: 1,
                },
            },
        ];
        const result = yield metrics_1.ComponentMetricHourly.aggregate(pipeline);
        return res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});
exports.getLogsForGraph = getLogsForGraph;
const grid_monitor = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield components_1.default.aggregate([
            // Fetch all components
            {
                $lookup: {
                    from: "components",
                    pipeline: [],
                    as: "components",
                },
            },
            // Unwind the components array
            { $unwind: "$components" },
            // Lookup the latest document from component_metric_instant based on componentID
            {
                $lookup: {
                    from: "component_metric_instants",
                    let: { componentID: "$components.componentID" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$componentID", "$$componentID"] },
                            },
                        },
                        // Sort documents by time in descending order
                        { $sort: { time: -1 } },
                        // Get the latest document
                        { $limit: 1 },
                    ],
                    as: "latestMetric",
                },
            },
            // Replace components with the latestMetric if it exists
            {
                $replaceRoot: {
                    newRoot: {
                        $mergeObjects: [
                            { $arrayElemAt: ["$latestMetric", 0] },
                            "$components",
                        ],
                    },
                },
            },
            // Project to include only necessary fields
            {
                $project: {
                    _id: 0, // Exclude _id field
                    componentID: "$componentID",
                    name: "$name",
                    value: "$value",
                    status: "$status",
                },
            },
            // Group by componentID to get only the latest metric for each component
            {
                $group: {
                    _id: "$componentID",
                    name: { $first: "$name" },
                    value: { $first: "$value" },
                    status: { $first: "$status" },
                },
            },
        ]);
        if (result) {
            return { success: true, data: result };
        }
    }
    catch (err) {
        console.error(err);
        return;
    }
});
exports.grid_monitor = grid_monitor;

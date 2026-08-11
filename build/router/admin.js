"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const express_validator_1 = require("express-validator");
const roleController_1 = require("../controllers/roleController");
const reqValidator_1 = require("../middlewares/reqValidator");
const user_auth_1 = require("../controllers/user_auth");
router.get("/get_privileges", 
// checkToken, check_admin,
roleController_1.get_privileges);
router.post("/add_privilege", 
// checkToken, check_admin,
[(0, express_validator_1.body)("name", "name is required").exists().isString()], reqValidator_1.validateRequest, roleController_1.add_privilege);
router.post("/add_role", 
// checkToken, check_admin,
[
    (0, express_validator_1.body)("name", "name of role is required").exists(),
    (0, express_validator_1.body)("privileges", "select privileges").exists().isArray(),
], reqValidator_1.validateRequest, roleController_1.add_role);
router.get("/get_roles", roleController_1.get_roles);
router.post("/signup", 
// checkToken, check_admin,
[
    (0, express_validator_1.body)("empID", "Employee ID missing.")
        .exists()
        .isString()
        .custom(reqValidator_1.isEmpIdUnique),
    (0, express_validator_1.body)("username", "Name should be at least 5 characters.")
        .exists()
        .isString()
        .isLength({ min: 5 }),
    (0, express_validator_1.body)("email", "Email is required.")
        .exists()
        .isEmail()
        .custom(reqValidator_1.isEmailUnique),
    (0, express_validator_1.body)("role", "Role is not specified.").exists().isString(),
    (0, express_validator_1.body)("password", "Password should be at least 2 characters.")
        .exists()
        .isLength({ min: 6 }),
], reqValidator_1.validateRequest, user_auth_1.signUp);
exports.default = router;

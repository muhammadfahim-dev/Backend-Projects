import { body } from "express-validator";


const userRegisterValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email is invalid"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("username is required")
            .isLowercase()
            .withMessage("username must me in lowe case")
            .isLength({ min: 3 })
            .withMessage("username must be at least 3 charectors"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("password is required"),
        body("fullname")
            .optional()
            .trim()
    ]
}


const userLoginValidator = () => {
    return [
        body("username")
            .trim()
            .optional(),

        body("email")
            .trim()
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("invalid email"),

        body("password")
            .trim()
            .notEmpty()
            .withMessage("password is required")
    ]
}


const changeCurrentPasswordValidator = () => {
    return [
        body("oldPassword")
            .notEmpty()
            .withMessage("old password is required"),

        body("newPassword")
            .notEmpty()
            .withMessage("new password is required")
    ]
}

const resetForgotPasswordValidator = () => {
    return [
        body("newPassword")
            .notEmpty()
            .withMessage("new password is required")
    ]
}

const forgotPasswordRequestValidator = () => {
    return [
        body("email")
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("invalid email")
    ]
}

export { userRegisterValidator, userLoginValidator, changeCurrentPasswordValidator, resetForgotPasswordValidator, forgotPasswordRequestValidator }

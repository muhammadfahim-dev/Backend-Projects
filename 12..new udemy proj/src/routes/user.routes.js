import express from "express"
import { registerUser, loginUser, logoutUser, verifyEmail, refreshAccessToken, forgotPasswordRequest, resetForgotPassword, currentUser, changeCurrentPassword, resendEmailVerification } from "../controllers/user.controllers.js"
import { validator } from "../middlewares/validator.middleware.js"
import { userRegisterValidator, userLoginValidator, forgotPasswordRequestValidator, resetForgotPasswordValidator, changeCurrentPasswordValidator } from "../validators/index.js"
import { verifyUser } from "../middlewares/auth.middlewares.js"


const router = express.Router()

// unsecured routes
router.route("/register").post(userRegisterValidator(), validator, registerUser)
router.route("/login").post(userLoginValidator(), validator, loginUser)
router.route("/verify-email/:verificationToken").get(verifyEmail)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/forgot-password").post(forgotPasswordRequestValidator(), validator, forgotPasswordRequest)
router.route("/reset-password/:resetToken").post(resetForgotPasswordValidator(), validator, resetForgotPassword)

// secured routes
router.route("/logout").post(verifyUser, logoutUser)
router.route("/current-user").post(verifyUser, currentUser)
router.route("/change-password").post(verifyUser, changeCurrentPasswordValidator(), validator, changeCurrentPassword)
router.route("/resend-email").post(verifyUser, resendEmailVerification)


export default router
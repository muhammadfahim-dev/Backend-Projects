import { APIError } from "../utils/apiError.js"
import { APIResponse } from "../utils/apiResponse.js"
import { User } from "../models/user.model.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js"
import jwt from "jsonwebtoken"


const generateAccessAndRefreshToken = async (userId) => {
    try {
        if (!userId) {
            throw new APIError(404, "please give user id")
        }

        const user = await User.findById(userId)

        if (!user) {
            throw new APIError(404, "user not found")
        }

        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }
    } catch (error) {
        console.log(error)
        throw new APIError(500, error.message || "something went wrong while generating the access and refresh token")
    }
}

const registerUser = asyncHandler(async (req, res) => {

    const { username, fullname, email, password, role } = req.body

    if ([username, password, email].some(field => field === "")) {
        return new APIError(404, "all Fields are required")
    }


    const existedUser = await User.findOne({
        $or: [{ email }, { username }]
    })

    if (existedUser) {
        throw new APIError(409, "User already exits by this email or username")
    }

    const user = await User.create({
        username,
        fullname,
        password,
        email,
        role: "USER",
        isEmailVerified: false,
    })

    const { unHashedToken, hashedToken, tokenExpiry } = await user.generateTempraryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "verification of email ",
        mailgenContent: emailVerificationMailgenContent(
            user?.username,
            `${req.protocol}//${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
        )
    })


    // await User.findById(user._id).select("-password -refreshToken -forgotPasswordToken -emailVerificationToken")

    return res
        .status(201)
        .json(new APIResponse(200, { user }, "user created successfully"))
})

const loginUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body

    if (!email || !password) {
        throw new APIError(400, "email or password is required")
    }

    const user = await User.findOne({ email })

    if (!user) {
        throw new APIError(404, "user not found")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new APIError(400, "password incorrect")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const options = {
        httpOnly: true,
        secure: true
    }

    return res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(new APIResponse(200,
            {
                user,
                accessToken,
                refreshToken
            },
            "user login sucessfully"
        ))
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findOneAndUpdate(req.user._id,
        {
            $set: {
                refreshToken: ""
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res.status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new APIResponse(200, {}, "user loged out successfully"))
})

const currentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new APIResponse(
            200,
            req.user,
            "current user fetched successfully"
        ))
})

const verifyEmail = asyncHandler(async (req, res) => {
    const { verificationToken } = req.params

    if (!verificationToken) {
        throw new APIError(400, "verification token is missing")
    }

    let hashedToken = crypto.createHash("sha256").update(verificationToken).digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: { $gt: Date.now() }
    })

    if (!user) {
        throw new APIError(400, "token is invalid or expired")
    }

    user.isEmailVerified = true
    await user.save({ validateBeforeSave: false })

    user.emailVerificationToken = undefined
    user.emailVerificationExpiry = undefined

    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new APIResponse(
            200,
            { isEmailVerified: true },
            "Email is verified successfully"
        ))
})

const resendEmailVerification = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)

    if (!user) {
        throw new APIError(404, "user not found")
    }

    if (user.isEmailVerified) {
        throw new APIError(409, "user email already verified")
    }

    const { unHashedToken, hashedToken, tokenExpiry } = await user.generateTempraryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpiry = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "email for verifying the user",
        mailgenContent: emailVerificationMailgenContent(
            user?.username,
            `${req.get("protocol")}://${req.get("host")}/api/v1/users/verify-email${unHashedToken}`
        )
    })

    return res
        .status(200)
        .json(new APIResponse(200, {}, "verification email sent to your email id "))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.body.refreshToken || req.cookies.refreshToken

    if (!incomingRefreshToken) {
        throw new APIError(400, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

        if (!decodedToken) {
            throw new APIError(400, "malformed refresh token")
        }

        const user = User.findById(decodedToken._id)

        if (!user) {
            throw new APIError(404, "user not found unauthorized refresh token")
        }

        if (user.refreshToken !== incomingRefreshToken) {
            throw new APIError(400, "refresh token expired")
        }

        const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshToken(user._id)

        const options = {
            httpOnly: true,
            secure: true
        }

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json(new APIResponse(200, { accessToken, refreshToken: newRefreshToken }, "access token refreshed f"))
    } catch (error) {
        throw new APIError(400, error.message || "something went wrong while refreshing the access token")
    }
})


const forgotPasswordRequest = asyncHandler(async (req, res) => {
    const { email } = req.body

    if (!email) {
        throw new APIError(400, "Email is missing")
    }

    const user = await User.findOne({ email })

    if (!user) {
        throw new APIError(404, "user not found")
    }

    const { unHashedToken, hashedToken, tokenExpiry } = await user.generateTempraryToken()

    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpiry = tokenExpiry
    await user.save({ validateBeforeSave: false })

    sendEmail({
        email: user.email,
        subjec: "forgot password request",
        mailgenContent: forgotPasswordMailgenContent(
            user.username,
            `${process.env.FORGOT_PASSWORD_URL}/${unHashedToken}`
        )
    })

    return res.status(200).json(new APIResponse(200, {}, "password reset mail has been sent on your mail id"))
})


const resetForgotPassword = asyncHandler(async (req, res) => {
    const { resetToken } = req.params
    const { newPassword } = req.body

    if (!resetToken) {
        throw new APIError(400, "reset token is not given")
    }

    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")

    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: { $gt: Date.now() }
    })

    if (!user) {
        throw new APIError(404, "user not found the token is invalid or expired")
    }

    user.password = newPassword
    user.forgotPasswordToken = undefined
    user.forgotPasswordExpiry = undefined
    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new APIResponse(200, {}, "password reset successfully"))
})


const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body

    if (oldPassword || newPassword) {
        throw new APIError(400, "fields missing")
    }

    const user = await User.findById(req.user._id)

    if (!user) {
        throw new APIError(404, "user not found unauthorized request")
    }

    const isPasswordValid = user.isPasswordCorrect(oldPassword)

    if (!isPasswordValid) {
        throw new APIError(400, "invalid password")
    }

    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new APIResponse(200, {}, "password changed sucessfully"))
})
export { registerUser, loginUser, logoutUser, currentUser, verifyEmail, resendEmailVerification, refreshAccessToken, forgotPasswordRequest, resetForgotPassword, changeCurrentPassword }


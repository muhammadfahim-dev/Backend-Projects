import mongoose, { Schema, model } from "mongoose";
import brcypt from "bcrypt"
import jwt from "jsonwebtoken"
import crypto from "crypto"


const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    fullname: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    avatar: {
        type: {
            url: String,
            localPath: String
        },
        default: {
            url: "",
            localPath: ""
        }
    },
    refreshToken: {
        type: String
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    forgotPasswordToken: {
        type: String
    },
    forgotPasswordExpiry: {
        type: Date
    },
    emailVerificationToken: {
        type: String
    },
    emailVerificationExpiry: {
        type: Date
    },
    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER"
    }
},
    { timestamps: true })


userSchema.set("toJSON", {
    transform: function (doc, ret) {
        delete ret.password,
            delete ret.refreshToken,
            delete ret.forgotPasswordToken,
            delete ret.emailVerificationToken

        return ret
    }
})


userSchema.pre("save", async function (next) {

    if (!this.isModified("password")) return next()

    this.password = await brcypt.hash(this.password, 10)

    next()
})


userSchema.methods.isPasswordCorrect = async function (password) {
    return await brcypt.compare(password, this.password)
}


userSchema.methods.generateAccessToken = function () {
    return jwt.sign({
        _id: this._id
    },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}


userSchema.methods.generateRefreshToken = function () {
    return jwt.sign({
        _id: this._id
    },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}


userSchema.methods.generateTempraryToken = function () {
    const unHashedToken = crypto.randomBytes(20).toString("hex")

    const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex")

    const tokenExpiry = Date.now() + (20 * 60 * 1000)

    return { unHashedToken, hashedToken, tokenExpiry }
}

const User = model("User", userSchema)
export { User }
import { Strategy as localStrategy } from "passport-local";
import { User } from "../models/user.models.js";
import bcrypt from "bcrypt";
import passport from "passport";

// export const LoginUser = async (passport) => {
//   passport.use(
//     new localStrategy(
//       { usernameField: "email" },
//       async (email, password, done) => {
//         try {
//           const user = await User.findOne({ email });

//           if (!user) {
//             return done(null, false, { message: "user not found" });
//           }

//           const isPasswordMatch = await bcrypt.compare(password, user.password);
//           if (!isPasswordMatch) {
//             return done(null, false, { message: "incorrect Password" });
//           }

//           return done(null, user, { message: "login successfully" });
//         } catch (error) {
//           return done(error, false);
//         }
//       }
//     )
//   );
// };

// save user._id to session

// passport.serializeUser((user, done) => {
//   done(null, user._id);
// });

// passport.deserializeUser(async (id, done) => {
//   try {
//     const user = await User.findById(id).select("-password");
//     if (!user) {
//       done(null, false);
//     }
//     done(null, user);

//   } catch (error) {

//     done(error);
//   }
// });

const passportLogin = async (passport) => {
  passport.use(
    new localStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await User.findOne({ email });
          if (!user) {
            return done(null, false);
          }

          const isMatched = await bcrypt.compare(password, user.password);

          if (!isMatched) {
            return done(null, false);
          }

          return done(null, user);
        } catch (error) {
          return done(null, error);
        }
      }
    )
  );
};

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);

    if (!user) {
      done(null, false);
    }

    done(null, user);
  } catch (error) {
    done(null, error);
  }
});

export { passportLogin };

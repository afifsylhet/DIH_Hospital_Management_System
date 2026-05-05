
import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import userDB from '../models/AuthModel.js';
import dotenv from 'dotenv';
dotenv.config();

const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: '5f8c12eb947d8a3b6c72f49e9a4e0oekfd3fbb61a8d7c9e4f5a1c7d2e9b0f6a3c' || 'your_jwt_secret',
};

passport.use(
    new JwtStrategy(opts, (jwt_payload, done) => {
        userDB.findOne({ _id: jwt_payload.id }, (err, user) => {
            if (err) return done(err, false);
            if (user) return done(null, user);
            return done(null, false);
        });
    })
);

export default passport;

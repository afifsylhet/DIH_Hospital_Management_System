// Middleware to check if user is authenticated (JWT)
import passport from '../config/passport.js';

// Use as: router.use(authenticate)
const authenticate = passport.authenticate('jwt', { session: false });

export default authenticate;

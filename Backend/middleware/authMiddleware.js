/**
 * Middleware to protect routes — only logged-in users (session) can proceed.
 * If not authenticated, responds with 401 Unauthorized.
 */
const protect = (req, res, next) => {
    if (req.session && req.session.userId) {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Unauthorized. Please log in first.' });
    }
};

module.exports = { protect };

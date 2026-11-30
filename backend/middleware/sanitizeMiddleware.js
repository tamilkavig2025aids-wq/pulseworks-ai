const sanitizeMiddleware = (req, res, next) => {
    const checkObject = (obj) => {
        if (obj === null || typeof obj !== "object") {
            return false;
        }

        for (const key of Object.keys(obj)) {
            if (key.startsWith("$") || key.includes(".")) {
                return true;
            }

            if (checkObject(obj[key])) {
                return true;
            }
        }

        return false;
    };

    if (checkObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Invalid input detected"
        });
    }

    next();
};

module.exports = sanitizeMiddleware;
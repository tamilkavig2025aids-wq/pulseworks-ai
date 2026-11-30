
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;

    let message = err.message || "Internal Server Error";

    // MongoDB invalid ID error
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Duplicate data error
    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate field value";
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;

import proxy from "express-http-proxy"

export const proxyWithHeader = (serviceUrl) => {
    return proxy(serviceUrl, {
        proxyReqOptDecorator: (proxyReqOpts, req) => {
            if (req.user) {
                proxyReqOpts.headers["x-user-id"] = req.user?._id
            }
            return proxyReqOpts
        },
        proxyErrorHandler: (err, res, next) => {
            console.error(`[Gateway Proxy Error] Target: ${serviceUrl} - Error:`, err?.code || err?.message)
            if (err?.code === "ECONNREFUSED" || err?.code === "ECONNRESET" || err?.code === "ETIMEDOUT") {
                return res.status(503).json({
                    success: false,
                    message: `Service at ${serviceUrl} is currently unreachable. Please make sure the service is running.`,
                    code: err.code
                })
            }
            next(err)
        }
    })
}
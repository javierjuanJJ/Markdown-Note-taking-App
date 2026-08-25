const DEFAULT_ORIGINS = ["*"];

export default function corsMiddleware(options = {}) {
  const allowedOrigins = options.origins || DEFAULT_ORIGINS;
  const allowedMethods = options.methods || "GET, POST, PUT, DELETE, OPTIONS";
  const allowedHeaders = options.headers || "Content-Type, Authorization";

  return function cors(req, res, next) {
    const origin = req.headers.origin;

    if (allowedOrigins.includes("*")) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    } else if (origin && allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }

    res.setHeader("Access-Control-Allow-Methods", allowedMethods);
    res.setHeader("Access-Control-Allow-Headers", allowedHeaders);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    next();
  };
}

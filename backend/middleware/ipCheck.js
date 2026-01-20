// const getClientIp = (req) => {
//     let ip =
//         req.headers["x-forwarded-for"] ? .split(",")[0] ||
//         req.connection ? .remoteAddress ||
//         req.socket ? .remoteAddress ||
//         req.ip;

//     if (!ip) return "";

//     // Clean IPv6 mapped IPv4
//     if (ip.startsWith("::ffff:")) {
//         ip = ip.replace("::ffff:", "");
//     }

//     return ip.trim();
// };

// const isIpAllowed = (clientIp) => {
//     return ALLOWED_IPS.some(allowedIp => clientIp.includes(allowedIp));
// };
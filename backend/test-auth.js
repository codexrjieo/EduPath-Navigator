const jwt = require("jsonwebtoken");

// Test token generation and verification
const testToken = jwt.sign({ userId: 1 }, "your-secret-key");
console.log("Test token:", testToken);

try {
  const decoded = jwt.verify(testToken, "your-secret-key");
  console.log("Token verified successfully:", decoded);
} catch (error) {
  console.error("Token verification failed:", error);
}

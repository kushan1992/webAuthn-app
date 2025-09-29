import {
  generateAuthenticationOptionsForUser,
  getUserByUsername,
} from "../../../lib/webauthn";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: "Username is required" });
    }

    const user = await getUserByUsername(username);
    console.log("Fetched user for authentication:", user);
    if (!user || user.authenticators.length === 0) {
      return res
        .status(400)
        .json({ error: "User not found or no authenticators registered" });
    }

    const options = await generateAuthenticationOptionsForUser(user);
    console.log("Generated authentication options:", options);

    // Store challenge in session
    req.session = req.session || {};
    req.session.challenge = options.challenge;
    req.session.userId = user.id;

    res.json(options);
  } catch (error) {
    console.error("Authentication options error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

import {
  generateRegistrationOptionsForUser,
  createUser,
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

    let user = await getUserByUsername(username);
    if (!user) {
      user = await createUser(username);
    }

    const options = await generateRegistrationOptionsForUser(user);

    // Store challenge in session (in production, use proper session management)
    req.session = req.session || {};
    req.session.challenge = options.challenge;
    req.session.userId = user.id;

    res.json(options);
  } catch (error) {
    console.error("Registration options error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

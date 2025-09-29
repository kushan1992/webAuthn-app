import {
  verifyAuthenticationForUser,
  getUserByUsername,
} from "../../../lib/webauthn";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { response, username, challenge } = req.body;

    // Get challenge and user from session
    // const expectedChallenge = req.session?.challenge;
    // const userId = req.session?.userId;

    // if (!expectedChallenge || !userId) {
    //   return res.status(400).json({ error: "Invalid session" });
    // }

    if (!challenge || !username) {
      return res
        .status(400)
        .json({ error: "Invalid expectedChallenge or username" });
    }

    const user = await getUserByUsername(username);
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const verified = await verifyAuthenticationForUser(
      user,
      response,
      challenge
    );

    if (verified) {
      // Clear session
      // delete req.session.challenge;
      // delete req.session.userId;

      res.json({
        verified: true,
        user: { id: user.id, username: user.username },
      });
    } else {
      res.status(400).json({ error: "Authentication failed" });
    }
  } catch (error) {
    console.error("Authentication verification error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

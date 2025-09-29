import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import clientPromise from "./mongodb";

const rpName = "WebAuthn Demo";
const rpID =
  process.env.NODE_ENV === "production" ? "web-authn-bfawl1s2y-kushan1992s-projects.vercel.app": "localhost";
const origin =
  process.env.NODE_ENV === "production"
    ? "https://web-authn-bfawl1s2y-kushan1992s-projects.vercel.app"
    : "http://localhost:3000";

export async function createUser(username) {
  const client = await clientPromise;
  const db = client.db("webauthn_demo");
  const users = db.collection("users");

  const user = {
    id: generateUserId(),
    username,
    authenticators: [],
    createdAt: new Date(),
  };

  await users.insertOne(user);
  return user;
}

export async function getUserByUsername(username) {
  const client = await clientPromise;
  const db = client.db("webauthn_demo");
  const users = db.collection("users");

  return await users.findOne({ username });
}

export async function getUserById(id) {
  const client = await clientPromise;
  const db = client.db("webauthn_demo");
  const users = db.collection("users");

  return await users.findOne({ id });
}

export async function updateUserAuthenticators(userId, authenticators) {
  const client = await clientPromise;
  const db = client.db("webauthn_demo");
  const users = db.collection("users");

  await users.updateOne({ id: userId }, { $set: { authenticators } });
}

export async function generateRegistrationOptionsForUser(user) {
  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userID: user.id,
    userName: user.username,
    userDisplayName: user.username,
    attestationType: "none",
    excludeCredentials: user.authenticators.map((authenticator) => ({
      id: authenticator.credentialID,
      type: "public-key",
      transports: authenticator.transports,
    })),
    authenticatorSelection: {
      residentKey: "discouraged",
      userVerification: "preferred",
      authenticatorAttachment: "platform", // Prefer built-in authenticators
    },
    supportedAlgorithmIDs: [-7, -257], // ES256 and RS256
  });

  return options;
}

export async function verifyRegistrationForUser(
  user,
  response,
  expectedChallenge
) {
  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
  });

  const { verified, registrationInfo } = verification;

  if (verified && registrationInfo) {
    const { credentialPublicKey, credentialID, counter } = registrationInfo;

    const existingDevice = user.authenticators.find((authenticator) =>
      Buffer.from(authenticator.credentialID, "base64").equals(credentialID)
    );

    if (!existingDevice) {
      const newAuthenticator = {
        credentialID: Buffer.from(credentialID).toString("base64"),
        credentialPublicKey:
          Buffer.from(credentialPublicKey).toString("base64"),
        counter,
        transports: response.response.transports,
      };

      user.authenticators.push(newAuthenticator);
      await updateUserAuthenticators(user.id, user.authenticators);
    }
  }

  return verified;
}

export async function generateAuthenticationOptionsForUser(user) {
  const options = await generateAuthenticationOptions({
    rpID,
    allowCredentials: user.authenticators.map((authenticator) => ({
      id: Buffer.from(authenticator.credentialID, "base64"),
      type: "public-key",
      transports: authenticator.transports,
    })),
  });

  return options;
}

export async function verifyAuthenticationForUser(
  user,
  response,
  expectedChallenge
) {
  const credentialID = Buffer.from(response.id, "base64url");

  const authenticator = user.authenticators.find((auth) =>
    Buffer.from(auth.credentialID, "base64").equals(credentialID)
  );

  if (!authenticator) {
    throw new Error("Authenticator not found");
  }

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    authenticator: {
      credentialID: Buffer.from(authenticator.credentialID, "base64"),
      credentialPublicKey: Buffer.from(
        authenticator.credentialPublicKey,
        "base64"
      ),
      counter: authenticator.counter,
      transports: authenticator.transports,
    },
  });

  const { verified, authenticationInfo } = verification;

  if (verified) {
    authenticator.counter = authenticationInfo.newCounter;
    await updateUserAuthenticators(user.id, user.authenticators);
  }

  return verified;
}

function generateUserId() {
  return Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0")
  ).join("");
}


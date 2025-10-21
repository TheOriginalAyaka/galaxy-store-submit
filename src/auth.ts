import fs from "node:fs";
import { HttpClient } from "@actions/http-client";
import jwt from "jsonwebtoken";
import { parseApiError } from "./error";

export async function generateAccessToken(
	serviceAccountId: string,
	privateKey: string,
): Promise<string> {
	let key: string;

	if (privateKey.includes("/") || privateKey.includes("\\")) {
		try {
			key = fs.readFileSync(privateKey, "utf-8");
		} catch (error) {
			if (error instanceof Error)
				throw new Error(`Failed to read private key file: ${error.message}`);
			throw new Error(`Failed to read private key file`);
		}
	} else {
		key = privateKey;
		if (!privateKey.includes("BEGIN PRIVATE KEY")) {
			key = Buffer.from(privateKey, "base64").toString("utf-8");
		}
	}

	const jwtPayload = {
		iss: serviceAccountId,
		scopes: ["publishing"],
		iat: Math.floor(Date.now() / 1000),
		exp: Math.floor(Date.now() / 1000) + 1200,
	};

	const signedJwt = jwt.sign(jwtPayload, key, { algorithm: "RS256" });

	const client = new HttpClient("galaxy-store-action");
	const response = await client.post(
		"https://devapi.samsungapps.com/auth/accessToken",
		JSON.stringify({}),
		{
			"Content-Type": "application/json",
			Authorization: `Bearer ${signedJwt}`,
		},
	);

	const body = await response.readBody();

	if (response.message.statusCode !== 200) {
		throw new Error(`Authentication failed: ${parseApiError(body)}`);
	}

	const data = JSON.parse(body);
	return data.createdItem.accessToken;
}

export async function createUploadSession(
	accessToken: string,
	serviceAccountId: string,
): Promise<string> {
	const client = new HttpClient("galaxy-store-action");
	const response = await client.post(
		"https://devapi.samsungapps.com/seller/createUploadSessionId",
		"{}",
		{
			Authorization: `Bearer ${accessToken}`,
			"service-account-id": serviceAccountId,
			"Content-Type": "application/json",
		},
	);

	const body = await response.readBody();

	if (response.message.statusCode !== 200) {
		throw new Error(`Session creation failed: ${parseApiError(body)}`);
	}

	const data = JSON.parse(body);
	return data.sessionId;
}

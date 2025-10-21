import * as fs from "node:fs";
import { HttpClient } from "@actions/http-client";
import FormData from "form-data";
import { parseApiError } from "./error";
import type { AddNewBinaryPayload } from "./types";

export async function uploadBinary(
	accessToken: string,
	serviceAccountId: string,
	sessionId: string,
	binaryPath: string,
): Promise<string> {
	const form = new FormData();
	form.append("sessionId", sessionId);
	form.append("file", fs.createReadStream(binaryPath));

	const client = new HttpClient("galaxy-store-action");

	const response = await client.post(
		"https://seller.samsungapps.com/galaxyapi/fileUpload",
		form.getBuffer().toString(),
		{
			Authorization: `Bearer ${accessToken}`,
			"service-account-id": serviceAccountId,
			Accept: "application/json",
			...form.getHeaders(),
		},
	);

	const body = await response.readBody();

	if (response.message.statusCode !== 200) {
		throw new Error(`Upload failed: ${parseApiError(body)}`);
	}

	const data = JSON.parse(body);
	return data.fileKey;
}

export async function addNewBinary(
	accessToken: string,
	serviceAccountId: string,
	contentId: string,
	fileKey: string,
	gms: "Y" | "N",
	binarySeqForDeviceInfo?: string,
): Promise<void> {
	const payload: AddNewBinaryPayload = {
		contentId,
		filekey: fileKey,
		gms,
	};

	if (binarySeqForDeviceInfo) {
		payload.binarySeqForDeviceInfo = binarySeqForDeviceInfo;
	}

	const client = new HttpClient("galaxy-store-action");
	const response = await client.post(
		"https://devapi.samsungapps.com/seller/v2/content/binary",
		JSON.stringify(payload),
		{
			Authorization: `Bearer ${accessToken}`,
			"service-account-id": serviceAccountId,
			"Content-Type": "application/json",
		},
	);

	const body = await response.readBody();

	if (response.message.statusCode !== 200) {
		throw new Error(`Content update failed: ${parseApiError(body)}`);
	}
}

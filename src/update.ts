import { HttpClient } from "@actions/http-client";
import { parseApiError } from "./error";
import type { ContentUpdatePayload } from "./types";

export async function updateContent(
	accessToken: string,
	serviceAccountId: string,
	contentId: string,
	defaultLanguageCode: string,
	paid: "Y" | "N",
	usExportLaws: boolean,
	publicationType: string,
): Promise<void> {
	const payload: ContentUpdatePayload = {
		contentId,
		defaultLanguageCode,
		paid,
		usExportLaws,
		publicationType,
	};

	const client = new HttpClient("galaxy-store-action");
	const response = await client.post(
		"https://devapi.samsungapps.com/seller/contentUpdate",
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

export async function submitApp(
	accessToken: string,
	serviceAccountId: string,
	contentId: string,
): Promise<void> {
	const client = new HttpClient("galaxy-store-action");
	const response = await client.post(
		"https://devapi.samsungapps.com/seller/contentSubmit",
		JSON.stringify({ contentId }),
		{
			Authorization: `Bearer ${accessToken}`,
			"service-account-id": serviceAccountId,
			"Content-Type": "application/json",
		},
	);

	const body = await response.readBody();

	if (response.message.statusCode !== 204) {
		throw new Error(`Submission failed: ${parseApiError(body)}`);
	}
}

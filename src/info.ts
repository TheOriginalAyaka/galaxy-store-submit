import { HttpClient } from "@actions/http-client";
import { parseApiError } from "./error";
import type { ContentInfo } from "./types";

export async function getContentInfo(
	accessToken: string,
	serviceAccountId: string,
	contentId: string,
	status: "SALE" | "REGISTRATION" = "SALE",
): Promise<ContentInfo> {
	const client = new HttpClient("galaxy-store-action");
	const response = await client.get(
		`https://devapi.samsungapps.com/seller/contentInfo?contentId=${contentId}&appStatus=${status}`,
		{
			Authorization: `Bearer ${accessToken}`,
			"service-account-id": serviceAccountId,
			"Content-Type": "application/json",
		},
	);

	const body = await response.readBody();
	const data = JSON.parse(body);

	if (response.message.statusCode !== 200) {
		throw new Error(`Content update failed: ${parseApiError(body)}`);
	}

	if (!data || !Array.isArray(data) || data.length === 0) {
		throw new Error(`Content info not found for contentId: ${contentId}`);
	}

	return data[0] as ContentInfo;
}

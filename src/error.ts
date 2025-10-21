export function parseApiError(body: string): string {
	const errorData = JSON.parse(body);
	if (errorData?.body?.errorMsg) {
		return errorData.body.errorMsg;
	} else if (errorData?.message) {
		return errorData.message;
	} else {
		return "Unknown error";
	}
}

export interface BinaryListItem {
	gms: "Y" | "N";
	filekey: string | null;
	fileName?: string;
	binarySeq?: string;
	versionCode?: string;
	versionName?: string;
	packageName?: string;
	nativePlatforms?: string | null;
	apiminSdkVersion?: string | null;
	apimaxSdkVersion?: string | null;
	iapSdk?: "Y" | "N";
}

export interface ContentUpdatePayload {
	contentId: string;
	defaultLanguageCode: string;
	paid: "Y" | "N";
	usExportLaws: boolean;
	publicationType: string;
}

export interface AddNewBinaryPayload {
	contentId: string;
	filekey: string;
	gms: "Y" | "N";
	binarySeqForDeviceInfo?: string;
}

export interface ContentInfo {
	contentId: string;
	appTitle: string;
	contentStatus: "REGISTERING" | "FOR_SALE" | "REGISTER_COMPLETE";
	defaultLanguageCode: string;
	binaryList: BinaryListItem[];
	usExportLaws: boolean;
	paid: "Y" | "N";
	ageLimit?: string;
	chinaAgeLimit?: string;
	publicationType: string;
}

export interface ActionInputs {
	serviceAccountId: string;
	privateKey: string;
	contentId: string;
	binaryPath: string;
	gms: "Y" | "N";
	existingBinarySeq?: string;
	autoSubmit: boolean;
}

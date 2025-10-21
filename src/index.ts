import * as fs from "node:fs";
import * as core from "@actions/core";
import { createUploadSession, generateAccessToken } from "./auth";
import { getContentInfo } from "./info";
import type { ActionInputs } from "./types";
import { submitApp, updateContent } from "./update";
import { addNewBinary, uploadBinary } from "./upload";

function getInputs(): ActionInputs {
	return {
		serviceAccountId: core.getInput("service-account-id", { required: true }),
		privateKey: core.getInput("private-key", { required: true }),
		contentId: core.getInput("content-id", { required: true }),
		binaryPath: core.getInput("binary-path", { required: true }),
		gms: (core.getInput("gms") || "N") as "Y" | "N",
		existingBinarySeq: core.getInput("existing-binary-seq") || undefined,
		autoSubmit: core.getBooleanInput("auto-submit"),
	};
}

async function run(): Promise<void> {
	try {
		const inputs = getInputs();

		if (!fs.existsSync(inputs.binaryPath)) {
			throw new Error(`Binary file not found: ${inputs.binaryPath}`);
		}

		core.info(`🚀 Starting Galaxy Store submission...`);

		core.startGroup("🔐 Authentication");
		const accessToken = await generateAccessToken(
			inputs.serviceAccountId,
			inputs.privateKey,
		);
		core.info("✅ Access token generated");
		core.endGroup();

		core.startGroup("ℹ️ Getting content info");
		const contentInfo = await getContentInfo(
			accessToken,
			inputs.serviceAccountId,
			inputs.contentId,
		);
		core.info(`📦 App: ${contentInfo.appTitle}`);
		core.endGroup();

		core.startGroup("📝 Creating upload session");
		const sessionId = await createUploadSession(
			accessToken,
			inputs.serviceAccountId,
		);
		core.info(`✅ Session ID: ${sessionId}`);
		core.endGroup();

		core.startGroup("📤 Uploading binary");
		const fileKey = await uploadBinary(
			accessToken,
			inputs.serviceAccountId,
			sessionId,
			inputs.binaryPath,
		);
		core.info(`✅ Binary uploaded. File key: ${fileKey}`);
		core.endGroup();

		core.startGroup("🔄 Updating app content");
		await updateContent(
			accessToken,
			inputs.serviceAccountId,
			inputs.contentId,
			contentInfo.defaultLanguageCode,
			contentInfo.paid,
			contentInfo.usExportLaws,
			contentInfo.publicationType,
		);
		core.info("✅ Content updated");
		core.endGroup();

		core.startGroup("🔄 Registering new binary");
		await addNewBinary(
			accessToken,
			inputs.serviceAccountId,
			inputs.contentId,
			fileKey,
			inputs.gms,
			inputs.existingBinarySeq,
		);
		core.info("✅ Binary registered");
		core.endGroup();

		if (inputs.autoSubmit) {
			core.startGroup("🚀 Submitting app");
			await submitApp(accessToken, inputs.serviceAccountId, inputs.contentId);
			core.info("✅ App submitted for review");
			core.setOutput("status", "submitted");
			core.endGroup();
		} else {
			core.setOutput("status", "uploaded");
			core.info(
				"⏸️ App uploaded but not submitted. Manual submission required.",
			);
		}

		core.info("🎉 Galaxy Store submission completed!");
	} catch (error) {
		if (error instanceof Error) {
			core.setFailed(`❌ ${error.message}`);
		} else {
			core.setFailed("An unknown error occurred");
		}
	}
}

run();

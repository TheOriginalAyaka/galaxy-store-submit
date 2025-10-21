# Galaxy Store Submit Action

A GitHub Action to automatically upload and submit Android applications (APK/AAB) to the Samsung Galaxy Store.

## Features

- Upload APK/AAB files to Samsung Galaxy Store
- Support for Google Mobile Services (GMS) configuration
- Automatic submission after upload (optional)
- JWT-based authentication using service account credentials

## Service Account Setup

To use this action, you need to create a service account in the Samsung Seller Portal. Here's how:

1. Log in to [Seller Portal](https://seller.samsungapps.com).
2. Go to **Assistance > API Service**.
3. Click **Create Service Account**.
4. In the Create Service Account window:
    - Select "Publishing & ITEM" service (this gives you the `publishing` scope needed for the API)
    - Click **Create**
5. In the Service account created window:
    - Click **Download Key** to save the private key file
    - **Important**: The private key will only be shown once and is not stored in Seller Portal
    - Store this key securely as you'll need it later
    - Copy the Service Account ID which will also be displayed on this screen
6. Set up GitHub Secrets:
    - Go to your GitHub repository settings
    - Navigate to Secrets and Variables > Actions
    - Create a new secret called `GALAXY_SERVICE_ACCOUNT_ID` with your Service Account ID
    - Create a new secret called `GALAXY_PRIVATE_KEY` with your private key
        - You can either use the raw key content, base64 encode it, or provide a file path

**⚠️ Security Note**: Never commit your private key to your repository. Always use GitHub Secrets to store sensitive credentials.

## Usage

Add the following step to your GitHub Actions workflow:

```yaml
- name: Submit to Galaxy Store
  uses: TheOriginalAyaka/galaxy-store-submit@v1
  with:
      service-account-id: ${{ secrets.GALAXY_SERVICE_ACCOUNT_ID }}
      private-key: ${{ secrets.GALAXY_PRIVATE_KEY }}
      content-id: "your-app-content-id"
      binary-path: "path/to/your/app.apk"
```

## Inputs

| Name                  | Description                                                           | Required | Default |
| --------------------- | --------------------------------------------------------------------- | -------- | ------- |
| `service-account-id`  | Samsung Service Account ID from Seller Portal                         | Yes      | -       |
| `private-key`         | Private key for JWT generation (Raw Key, base64 encoded or file path) | Yes      | -       |
| `content-id`          | Content ID of the app in Galaxy Store                                 | Yes      | -       |
| `binary-path`         | Path to the APK or AAB file to upload                                 | Yes      | -       |
| `gms`                 | Google Mobile Services (Y/N)                                          | No       | "N"     |
| `existing-binary-seq` | Binary sequence for setting device group mapping information          | No       | -       |
| `auto-submit`         | Automatically submit after upload                                     | No       | "true"  |

## Outputs

| Name     | Description       |
| -------- | ----------------- |
| `status` | Submission status |

## Example Workflow

```yaml
name: Release to Galaxy Store

on:
    release:
        types: [published]

jobs:
    deploy:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4

            # Your build steps here

            - name: Submit to Galaxy Store
              uses: TheOriginalAyaka/galaxy-store-submit@v1
              with:
                  service-account-id: ${{ secrets.GALAXY_SERVICE_ACCOUNT_ID }}
                  private-key: ${{ secrets.GALAXY_PRIVATE_KEY }}
                  content-id: "your-app-content-id"
                  binary-path: "build/outputs/app-release.apk"
                  gms: "Y"
                  auto-submit: "true"
```

## Development

This action is built using [Bun](https://bun.sh) and TypeScript.

### Prerequisites

- [Bun](https://bun.sh) installed

### Setup

1. Clone the repository
2. Install dependencies:

```bash
bun install
```

### Build

To build the action:

```bash
bun run build
```

This will:

1. Format the code
2. Run linting
3. Build and minify the source code

## License

This project is licensed under the MIT License.

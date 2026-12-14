/**
 * Server-only Cloudflare R2 configuration boundary.
 * Credentials must never use NEXT_PUBLIC_ prefixes.
 */

export type R2Env = {
  bucketName: string;
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  s3Endpoint: string;
  publicBaseUrl: string;
};

function readRequired(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getR2Env(): R2Env | null {
  const bucketName = readRequired("R2_BUCKET_NAME");
  const accountId = readRequired("R2_ACCOUNT_ID");
  const accessKeyId = readRequired("R2_ACCESS_KEY_ID");
  const secretAccessKey = readRequired("R2_SECRET_ACCESS_KEY");
  const s3Endpoint = readRequired("R2_S3_ENDPOINT");
  const publicBaseUrl = readRequired("R2_PUBLIC_BASE_URL");

  if (
    !bucketName ||
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    !s3Endpoint ||
    !publicBaseUrl
  ) {
    return null;
  }

  return {
    bucketName,
    accountId,
    accessKeyId,
    secretAccessKey,
    s3Endpoint,
    publicBaseUrl,
  };
}

export function isR2Configured(): boolean {
  return getR2Env() !== null;
}

export function assertR2Configured(): R2Env {
  const env = getR2Env();
  if (!env) {
    throw new Error(
      "Cloudflare R2 is not configured. Set R2_* server environment variables. See docs/media/r2-architecture.md.",
    );
  }
  return env;
}

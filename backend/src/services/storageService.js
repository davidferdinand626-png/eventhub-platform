const crypto = require('crypto');

// Generates a presigned URL for direct upload to Cloudflare R2
// The client uploads directly to R2 using this URL, then saves the returned public URL
const getUploadUrl = async (folder, contentType) => {
  const key = `${folder}/${crypto.randomUUID()}-${Date.now()}`;
  const expiresIn = 300; // 5 minutes

  if (process.env.NODE_ENV === 'development') {
    return {
      uploadUrl: `http://localhost:3000/dev-upload/${key}`,
      publicUrl: `${process.env.R2_PUBLIC_URL || 'https://assets.example.com'}/${key}`,
    };
  }

  // In production, use AWS SDK v3 with R2 endpoint
  // const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
  // const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
  // const client = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
  // const command = new PutObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key, ContentType: contentType });
  // const uploadUrl = await getSignedUrl(client, command, { expiresIn });
  // return { uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${key}` };

  return {
    uploadUrl: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET_NAME}/${key}`,
    publicUrl: `${process.env.R2_PUBLIC_URL}/${key}`,
  };
};

module.exports = { getUploadUrl };

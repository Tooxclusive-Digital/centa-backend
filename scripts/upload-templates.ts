/**
 * Uploads the files people download from the dashboard to S3, public:
 * - templates/import-examples/*.csv: the example for each "Import" dialog
 * - src/templates/*_template.xlsx: the blank PAYE, NHF and pension schedules
 *
 * Uses AWS_REGION, AWS_BUCKET_NAME and the AWS keys from .env, like the app.
 * Safe to run again: it overwrites the same keys.
 *
 *   npx ts-node --transpile-only scripts/upload-templates.ts
 */
import 'dotenv/config';
import { readdirSync, readFileSync } from 'fs';
import { basename, join } from 'path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const XLSX =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const root = join(__dirname, '..');
const examples = join(root, 'templates/import-examples');

const files = [
  ...readdirSync(examples)
    .filter((name) => name.endsWith('.csv'))
    .map((name) => ({
      path: join(examples, name),
      key: `templates/import-examples/${name}`,
      type: 'text/csv; charset=utf-8',
    })),
  ...[
    ['tax_template.xlsx', 'paye-template.xlsx'],
    ['nhf_template.xlsx', 'nhf-template.xlsx'],
    ['pension_template.xlsx', 'pension-template.xlsx'],
  ].map(([from, to]) => ({
    path: join(root, 'src/templates', from),
    key: `templates/tax-filing/${to}`,
    type: XLSX,
  })),
];

async function main() {
  const bucket = process.env.AWS_BUCKET_NAME;
  if (!bucket || !process.env.AWS_REGION) {
    throw new Error('AWS_BUCKET_NAME and AWS_REGION must be set.');
  }
  const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
    },
  });
  for (const file of files) {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: file.key,
        Body: readFileSync(file.path),
        ContentType: file.type,
        ContentDisposition: `attachment; filename="${basename(file.key)}"`,
        CacheControl: 'public, max-age=300',
        ACL: 'public-read',
      }),
    );
    console.log(`https://${bucket}.s3.amazonaws.com/${file.key}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

import { Injectable, Inject } from '@nestjs/common';
import {
  PutObjectCommand,
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { db } from '../../drizzle/types/drizzle';
import { DRIZZLE } from '../../drizzle/drizzle.module';
import { companyFileFolders } from 'src/drizzle/schema';
import { eq, and } from 'drizzle-orm';

@Injectable()
export class AwsService {
  private s3Client = new S3Client({
    region: this.configService.get('AWS_REGION'),
  });

  constructor(
    private configService: ConfigService,
    @Inject(DRIZZLE) private db: db,
  ) {}

  async ensureReportsFolder(companyId: string): Promise<string> {
    const existing = await this.db
      .select()
      .from(companyFileFolders)
      .where(
        and(
          eq(companyFileFolders.companyId, companyId),
          eq(companyFileFolders.name, 'Reports'),
          eq(companyFileFolders.isSystem, true),
        ),
      );

    if (existing.length > 0) {
      return existing[0].id;
    }

    const [created] = await this.db
      .insert(companyFileFolders)
      .values({
        companyId,
        name: 'Reports',
        isSystem: true,
      })
      .returning({ id: companyFileFolders.id });

    return created.id;
  }

  async uploadImageToS3(email: string, fileName: string, image: any) {
    const base64Data = Buffer.from(
      image.replace(/^data:image\/\w+;base64,/, ''),
      'base64',
    );

    const contentType = image.startsWith('data:image/png')
      ? 'image/png'
      : 'image/jpeg';

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.configService.get('AWS_BUCKET_NAME'),
        Key: `${email}/${fileName}`,
        Body: base64Data,
        ContentEncoding: 'base64',
        ContentType: contentType,
        ACL: 'public-read',
      }),
    );

    // Callers reuse file names (avatar, company-logo), so the object URL never
    // changes. The version makes each upload a new URL, or browsers keep
    // showing the cached old image. S3 ignores the query string.
    return `https://${this.configService.get('AWS_BUCKET_NAME')}.s3.amazonaws.com/${email}/${fileName}?v=${Date.now()}`;
  }

  async uploadPdfToS3(email: string, fileName: string, pdfBuffer: Buffer) {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.configService.get('AWS_BUCKET_NAME'),
        Key: `${email}/${fileName}`,
        Body: pdfBuffer,
        ContentType: 'application/pdf',
        ACL: 'public-read',
      }),
    );

    return `https://${this.configService.get('AWS_BUCKET_NAME')}.s3.amazonaws.com/${email}/${fileName}`;
  }

  /**
   * Uploads a file that only signed links can open, for private records such
   * as contracts and IDs. Returns the object's key.
   */
  async uploadPrivateFile(key: string, body: Buffer, contentType: string) {
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.configService.get('AWS_BUCKET_NAME'),
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
    return key;
  }

  async deleteFile(key: string) {
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.configService.get('AWS_BUCKET_NAME'),
        Key: key,
      }),
    );
  }

  /** The object key for a URL in this bucket, or null for any other URL. */
  keyFromUrl(url: string): string | null {
    const bucket = this.configService.get('AWS_BUCKET_NAME');
    try {
      const parsed = new URL(url);
      if (!bucket || !parsed.hostname.startsWith(`${bucket}.s3.`)) return null;
      return decodeURIComponent(parsed.pathname.replace(/^\//, '')) || null;
    } catch {
      return null;
    }
  }

  /**
   * A link to a private file, valid for five minutes unless asked otherwise.
   * `disposition` sets how a browser treats it, such as
   * `attachment; filename="notes.pdf"` to download it under that name.
   */
  async getSignedUrl(
    key: string,
    options: { expiresIn?: number; disposition?: string } = {},
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.configService.get('AWS_BUCKET_NAME'),
      Key: key,
      ResponseContentDisposition: options.disposition,
    });

    return getSignedUrl(this.s3Client, command, {
      expiresIn: options.expiresIn ?? 300,
    });
  }
}

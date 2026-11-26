import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { and, desc, eq } from 'drizzle-orm';
import { AwsService } from 'src/common/aws/aws.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { employeeDocuments } from '../schema/employee-documents.schema';
import { UploadEmployeeDocumentDto } from './upload-employee-document.dto';

/** The file types HR can upload, and the most a file can weigh. */
const ALLOWED_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
};
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

/** Splits a data URL into its type and bytes, or says what's wrong. */
export function decodeDataUrl(dataUrl: string) {
  const match = /^data:([^;,]+);base64,(.+)$/s.exec(dataUrl ?? '');
  if (!match) throw new BadRequestException('The file could not be read.');
  const contentType = match[1].toLowerCase();
  if (!ALLOWED_TYPES[contentType]) {
    throw new BadRequestException(
      'Upload a PDF, Word document, PNG or JPG file.',
    );
  }
  const body = Buffer.from(match[2], 'base64');
  if (!body.length) throw new BadRequestException('The file is empty.');
  if (body.length > MAX_DOCUMENT_BYTES) {
    throw new BadRequestException('Files can be up to 5 MB.');
  }
  return { contentType, extension: ALLOWED_TYPES[contentType], body };
}

/**
 * Documents kept on an employee's record, such as contracts and IDs. New
 * files are private: they open through short-lived signed links.
 */
@Injectable()
export class EmployeeDocumentsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly aws: AwsService,
  ) {}

  async list(employeeId: string) {
    return this.db
      .select({
        id: employeeDocuments.id,
        type: employeeDocuments.type,
        fileName: employeeDocuments.fileName,
        status: employeeDocuments.status,
        uploadedAt: employeeDocuments.uploadedAt,
      })
      .from(employeeDocuments)
      .where(eq(employeeDocuments.employeeId, employeeId))
      .orderBy(desc(employeeDocuments.uploadedAt))
      .execute();
  }

  async upload(
    companyId: string,
    employeeId: string,
    dto: UploadEmployeeDocumentDto,
  ) {
    const { contentType, extension, body } = decodeDataUrl(dto.file);
    const name = dto.fileName.trim().replace(/[\\/]/g, '-');
    const safe = name.replace(/[^\w.-]+/g, '_').slice(0, 80) || 'document';
    const withExtension = safe.toLowerCase().endsWith(`.${extension}`)
      ? safe
      : `${safe}.${extension}`;
    const key = `employee-documents/${companyId}/${employeeId}/${randomUUID()}-${withExtension}`;

    await this.aws.uploadPrivateFile(key, body, contentType);
    try {
      const [created] = await this.db
        .insert(employeeDocuments)
        .values({
          employeeId,
          type: dto.type,
          fileName: name,
          fileUrl: key,
          status: 'uploaded',
        })
        .returning({
          id: employeeDocuments.id,
          type: employeeDocuments.type,
          fileName: employeeDocuments.fileName,
          status: employeeDocuments.status,
          uploadedAt: employeeDocuments.uploadedAt,
        })
        .execute();
      return created;
    } catch (error) {
      // Don't leave a file behind that nothing points to.
      await this.aws.deleteFile(key).catch(() => undefined);
      throw error;
    }
  }

  private async find(employeeId: string, documentId: string) {
    const [row] = await this.db
      .select()
      .from(employeeDocuments)
      .where(
        and(
          eq(employeeDocuments.id, documentId),
          eq(employeeDocuments.employeeId, employeeId),
        ),
      )
      .limit(1)
      .execute();
    if (!row) throw new NotFoundException('Document not found.');
    return row;
  }

  /** Where the file is stored: a key in our bucket, or an outside link. */
  private keyFor(fileUrl: string) {
    return /^https?:\/\//i.test(fileUrl)
      ? this.aws.keyFromUrl(fileUrl)
      : fileUrl;
  }

  /** A link to open the file, valid for five minutes. */
  async link(employeeId: string, documentId: string) {
    const row = await this.find(employeeId, documentId);
    const key = this.keyFor(row.fileUrl);
    return { url: key ? await this.aws.getSignedUrl(key) : row.fileUrl };
  }

  async remove(employeeId: string, documentId: string) {
    const row = await this.find(employeeId, documentId);
    await this.db
      .delete(employeeDocuments)
      .where(eq(employeeDocuments.id, row.id))
      .execute();
    const key = this.keyFor(row.fileUrl);
    if (key) await this.aws.deleteFile(key).catch(() => undefined);
    return { id: row.id };
  }
}

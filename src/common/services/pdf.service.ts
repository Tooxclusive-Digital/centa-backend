import { Injectable, Inject } from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { PayslipService } from 'src/modules/payroll/payslip/payslip.service';
import { AwsService } from '../aws/aws.service';
import type { db } from 'src/drizzle/types/drizzle';
import { DRIZZLE } from '../../drizzle/drizzle.module';
import { loadPayslipDocument } from 'src/modules/payroll/payslip/payslip-document';
import { payslipHtml } from 'src/modules/payroll/payslip/payslip-template';
import { chromium } from 'playwright-chromium';

@Injectable()
export class PdfService {
  private s3: S3Client;
  private bucketName = process.env.S3_BUCKET_NAME || 'your-bucket-name';

  constructor(
    @Inject(DRIZZLE) private db: db,
    private readonly payslipService: PayslipService,
    private readonly awsService: AwsService,
  ) {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
  }

  async generatePayslipPdf(payslipId: string): Promise<Buffer> {
    const { payslip, document } = await loadPayslipDocument(this.db, payslipId);
    const pdfBuffer = await this.htmlToPdf(payslipHtml(document));

    // Private: opened through a link made for someone allowed to see it.
    const key = await this.awsService.uploadPrivateFile(
      `payslips/${payslip.companyId}/${payslip.id}.pdf`,
      pdfBuffer,
      'application/pdf',
    );
    await this.payslipService.savePdfKey(payslip, key);

    return Buffer.from(pdfBuffer);
  }

  /** Internal helper: Convert HTML → PDF using Playwright */
  private async htmlToPdf(html: string): Promise<Buffer> {
    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      return await page.pdf({
        // The page sets its own size and margins.
        preferCSSPageSize: true,
        printBackground: true,
      });
    } finally {
      await browser.close();
    }
  }
}

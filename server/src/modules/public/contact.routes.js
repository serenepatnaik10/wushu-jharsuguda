import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { ContactInfo, EnquiryFormConfig, MapConfig } from '../../models/ContentSingletons.js';
import { EnquirySubmission } from '../../models/ContentCollections.js';
import { resolvePublicContext } from './publicContext.js';
import { recordAudit } from '../../services/audit.service.js';
import { sendEmail } from '../../services/email.service.js';
import { publicEnquiryRateLimiter } from '../../shared/rateLimit.js';
import { enquirySubmissionSchema } from '../../shared/validators.js';

const router = Router();

router.get(
  '/contact',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;
    const [contact, mapConfig, enquiryConfig] = await Promise.all([
      ContactInfo.findOne({ associationId }).lean(),
      MapConfig.findOne({ associationId }).lean(),
      EnquiryFormConfig.findOne({ associationId }).lean(),
    ]);
    res.json({
      contact,
      mapConfig,
      enquiryConfig: enquiryConfig
        ? {
            formHeading: enquiryConfig.formHeading,
            fullNameEnabled: enquiryConfig.fullNameEnabled,
            emailEnabled: enquiryConfig.emailEnabled,
            phoneEnabled: enquiryConfig.phoneEnabled,
            enquiryTypeOptions: enquiryConfig.enquiryTypeOptions,
            messageEnabled: enquiryConfig.messageEnabled,
            consentNote: enquiryConfig.consentNote,
            submitButtonLabel: enquiryConfig.submitButtonLabel,
            successMessage: enquiryConfig.successMessage,
          }
        : null,
    });
  }),
);

router.post(
  '/enquiries',
  publicEnquiryRateLimiter,
  asyncHandler(async (req, res) => {
    const parsed = enquirySubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.issues[0]?.message || 'Please check your enquiry details.');
    }

    const { assoc } = await resolvePublicContext(req);
    const formConfig = await EnquiryFormConfig.findOne({ associationId: assoc._id }).lean();

    // Enforce the admin-configured form fields (EnquiryFormConfig toggles).
    const d = parsed.data;
    if (formConfig?.fullNameEnabled !== false && d.fullName.trim().length < 2) {
      throw new AppError(400, 'Full name must be at least 2 characters.');
    }
    if (formConfig?.emailEnabled !== false && !d.email.trim()) {
      throw new AppError(400, 'Valid email address is required.');
    }
    if (formConfig?.messageEnabled !== false && d.message.trim().length < 10) {
      throw new AppError(400, 'Message must be at least 10 characters.');
    }
    if (d.enquiryType.trim().length < 2) {
      throw new AppError(400, 'Please select an enquiry type.');
    }
    const typeOptions = formConfig?.enquiryTypeOptions || [];
    if (typeOptions.length && !typeOptions.includes(d.enquiryType)) {
      throw new AppError(400, 'Please select a valid enquiry type.');
    }

    const submission = await EnquirySubmission.create({
      associationId: assoc._id,
      ...parsed.data,
    });

    const recipient = formConfig?.recipientEmail?.trim();
    if (recipient) {
      try {
        await sendEmail({
          to: recipient,
          subject: `[${assoc.shortCode}] New Website Enquiry: ${parsed.data.enquiryType}`,
          text: `From: ${parsed.data.fullName} (${parsed.data.email}, ${parsed.data.phone || 'N/A'})\nType: ${parsed.data.enquiryType}\n\n${parsed.data.message}`,
        });
      } catch (mailErr) {
        console.error('Enquiry notification email error:', mailErr.message);
      }
    } else {
      console.warn('Enquiry saved without an email notification: no recipientEmail is configured for this association.');
    }

    await recordAudit({
      associationId: assoc._id,
      user: { name: parsed.data.fullName, roleName: 'Visitor' },
      action: 'enquiry.submit',
      resourceType: 'messages',
      resourceId: String(submission._id),
      req,
      result: 'success',
      after: { enquiryType: parsed.data.enquiryType },
    });

    res.status(201).json({
      ok: true,
      id: String(submission._id),
      message: formConfig?.successMessage || 'Thank you — your enquiry has been recorded.',
    });
  }),
);

export default router;

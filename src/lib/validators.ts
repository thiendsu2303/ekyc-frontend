import { z } from 'zod';

export const sessionSchema = z.object({
  sessionId: z.string().uuid(),
});

export const documentUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 10 * 1024 * 1024, 'File size must be less than 10MB')
    .refine(
      (file) => file.type.startsWith('image/'),
      'File must be an image'
    ),
  type: z.enum(['ID_CARD', 'PASSPORT', 'DRIVER_LICENSE']),
});

export const selfieUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 5 * 1024 * 1024, 'File size must be less than 5MB')
    .refine(
      (file) => file.type.startsWith('image/'),
      'File must be an image'
    ),
});

export const livenessUploadSchema = z.object({
  files: z
    .array(z.instanceof(File))
    .min(3, 'At least 3 frames required')
    .max(5, 'Maximum 5 frames allowed')
    .refine(
      (files) => files.every((file) => file.size <= 2 * 1024 * 1024),
      'Each file must be less than 2MB'
    )
    .refine(
      (files) => files.every((file) => file.type.startsWith('image/')),
      'All files must be images'
    ),
});

export const adminDecisionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  note: z.string().optional(),
});

export const sessionFilterSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']).optional(),
  q: z.string().optional(),
  page: z.number().min(1).optional(),
  size: z.number().min(1).max(100).optional(),
});

export type SessionFormData = z.infer<typeof sessionSchema>;
export type DocumentUploadFormData = z.infer<typeof documentUploadSchema>;
export type SelfieUploadFormData = z.infer<typeof selfieUploadSchema>;
export type LivenessUploadFormData = z.infer<typeof livenessUploadSchema>;
export type AdminDecisionFormData = z.infer<typeof adminDecisionSchema>;
export type SessionFilterFormData = z.infer<typeof sessionFilterSchema>;

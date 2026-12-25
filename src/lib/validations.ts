import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  rememberMe: z.boolean().optional(),
});

export const signupSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Please confirm your password."),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const projectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters.").max(80),
  description: z.string().min(8, "Please provide a brief project description.").max(500),
  status: z.enum(["Planning", "In Progress", "On Hold", "Completed"]),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]),
  startDate: z.string().min(1, "Start date is required."),
  dueDate: z.string().min(1, "Deadline is required."),
  memberIds: z.array(z.string()).min(1, "Assign at least one team member."),
});

export const taskSchema = z.object({
  title: z.string().min(2, "Task title must be at least 2 characters.").max(120),
  description: z.string().max(600).optional().default(""),
  projectId: z.string().min(1, "Please select a project."),
  assigneeId: z.string().min(1, "Please assign a team member."),
  status: z.enum(["To Do", "In Progress", "In Review", "Completed"]),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]),
  dueDate: z.string().min(1, "Due date is required."),
});

export const inviteMemberSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  role: z.enum(["Owner", "Admin", "Member"]),
});

export const profileSettingsSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  jobTitle: z.string().min(2, "Job title is required."),
  department: z.string().optional(),
});

export const workspaceSettingsSchema = z.object({
  name: z.string().min(2, "Workspace name must be at least 2 characters."),
  description: z.string().min(4, "Please add a short description.").max(300),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Enter your current password."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ProjectFormValues = z.infer<typeof projectSchema>;
export type TaskFormValues = z.infer<typeof taskSchema>;
export type InviteMemberFormValues = z.infer<typeof inviteMemberSchema>;
export type ProfileSettingsFormValues = z.infer<typeof profileSettingsSchema>;
export type WorkspaceSettingsFormValues = z.infer<typeof workspaceSettingsSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

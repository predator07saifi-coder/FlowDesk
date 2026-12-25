"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Monitor, Moon, Shield, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  changePasswordSchema,
  profileSettingsSchema,
  workspaceSettingsSchema,
  type ChangePasswordFormValues,
  type ProfileSettingsFormValues,
  type WorkspaceSettingsFormValues,
} from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { ThemePreference } from "@/types";

export default function SettingsPage() {
  const user = useCurrentUser();
  const workspaces = useFlowDeskStore((s) => s.workspaces);
  const activeWorkspaceId = useFlowDeskStore((s) => s.activeWorkspaceId);
  const theme = useFlowDeskStore((s) => s.theme);
  const setTheme = useFlowDeskStore((s) => s.setTheme);
  const updateProfile = useFlowDeskStore((s) => s.updateProfile);
  const updateWorkspace = useFlowDeskStore((s) => s.updateWorkspace);
  const notificationPrefs = useFlowDeskStore((s) => s.notificationPrefs);
  const updateNotificationPrefs = useFlowDeskStore((s) => s.updateNotificationPrefs);
  const sessions = useFlowDeskStore((s) => s.sessions);
  const revokeSession = useFlowDeskStore((s) => s.revokeSession);
  const pushToast = useFlowDeskStore((s) => s.pushToast);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const profileForm = useForm<ProfileSettingsFormValues>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      jobTitle: user.jobTitle,
      department: user.department ?? "",
    },
  });

  useEffect(() => {
    profileForm.reset({
      name: user.name,
      email: user.email,
      jobTitle: user.jobTitle,
      department: user.department ?? "",
    });
  }, [user, profileForm]);

  const workspaceForm = useForm<WorkspaceSettingsFormValues>({
    resolver: zodResolver(workspaceSettingsSchema),
    defaultValues: {
      name: activeWorkspace?.name ?? "",
      description: activeWorkspace?.description ?? "",
    },
  });

  useEffect(() => {
    if (activeWorkspace) {
      workspaceForm.reset({
        name: activeWorkspace.name,
        description: activeWorkspace.description,
      });
    }
  }, [activeWorkspace, workspaceForm]);

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSavePassword = () => {
    passwordForm.reset();
    pushToast({
      title: "Password updated (mock)",
      description: "No credentials were sent to a server or saved locally.",
      variant: "success",
    });
  };

  const THEME_OPTIONS: Array<{
    value: ThemePreference;
    label: string;
    description: string;
    icon: typeof Sun;
  }> = [
    { value: "light", label: "Light", description: "Clean bright interface", icon: Sun },
    { value: "dark", label: "Dark", description: "Low-glare dark workspace", icon: Moon },
    { value: "system", label: "System", description: "Match device preference", icon: Monitor },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Manage your profile, workspace preferences, appearance, and notifications."
      />

      <Tabs defaultValue="profile" className="space-y-5">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal details displayed across the workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <UserAvatar user={user} size="lg" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.role} · {user.email}</p>
                </div>
              </div>

              <form
                onSubmit={profileForm.handleSubmit((vals) => updateProfile(vals))}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-name">Full name</Label>
                    <Input id="prof-name" {...profileForm.register("name")} />
                    {profileForm.formState.errors.name && (
                      <p className="text-xs text-destructive">
                        {profileForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-email">Email</Label>
                    <Input id="prof-email" type="email" {...profileForm.register("email")} />
                    {profileForm.formState.errors.email && (
                      <p className="text-xs text-destructive">
                        {profileForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-title">Job title</Label>
                    <Input id="prof-title" {...profileForm.register("jobTitle")} />
                    {profileForm.formState.errors.jobTitle && (
                      <p className="text-xs text-destructive">
                        {profileForm.formState.errors.jobTitle.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-dept">Department</Label>
                    <Input id="prof-dept" {...profileForm.register("department")} />
                  </div>
                </div>
                <Button type="submit">Save profile</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workspace">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Settings</CardTitle>
              <CardDescription>
                Configure details for {activeWorkspace?.name}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={workspaceForm.handleSubmit((vals) => {
                  if (activeWorkspace) updateWorkspace(activeWorkspace.id, vals);
                })}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="ws-name">Workspace name</Label>
                  <Input id="ws-name" {...workspaceForm.register("name")} />
                  {workspaceForm.formState.errors.name && (
                    <p className="text-xs text-destructive">
                      {workspaceForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ws-desc">Description</Label>
                  <Textarea id="ws-desc" rows={3} {...workspaceForm.register("description")} />
                  {workspaceForm.formState.errors.description && (
                    <p className="text-xs text-destructive">
                      {workspaceForm.formState.errors.description.message}
                    </p>
                  )}
                </div>
                <Button type="submit">Save workspace</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Choose how FlowDesk looks on this device.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTheme(opt.value)}
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                        active
                          ? "border-primary bg-primary/[0.05] ring-1 ring-primary/30"
                          : "border-border hover:bg-muted/50"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-lg",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose which workspace events trigger alerts.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {[
                {
                  key: "emailNotifications" as const,
                  title: "Email notifications",
                  desc: "Receive important activity summaries via email (mock).",
                },
                {
                  key: "taskUpdates" as const,
                  title: "Task updates",
                  desc: "Notify when tasks assigned to you change status or due date.",
                },
                {
                  key: "projectUpdates" as const,
                  title: "Project updates",
                  desc: "Alerts for project milestones, edits, and deadlines.",
                },
                {
                  key: "mentions" as const,
                  title: "Mentions & comments",
                  desc: "Notify when teammates comment on your tasks.",
                },
                {
                  key: "weeklyDigest" as const,
                  title: "Weekly digest",
                  desc: "Receive a Monday morning summary of team progress.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    checked={notificationPrefs[item.key]}
                    onCheckedChange={(checked) =>
                      updateNotificationPrefs({ [item.key]: checked })
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Change Password
              </CardTitle>
              <CardDescription>
                Mock interface only — passwords are never stored or sent to a server.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onSavePassword)}
                className="space-y-4 max-w-md"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="cur-pw">Current password</Label>
                  <Input
                    id="cur-pw"
                    type="password"
                    {...passwordForm.register("currentPassword")}
                  />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-pw">New password</Label>
                  <Input
                    id="new-pw"
                    type="password"
                    {...passwordForm.register("newPassword")}
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="conf-pw">Confirm new password</Label>
                  <Input
                    id="conf-pw"
                    type="password"
                    {...passwordForm.register("confirmPassword")}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
                <Button type="submit">Update password</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Sessions</CardTitle>
              <CardDescription>
                Simulated devices signed in to your account.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground flex items-center gap-2">
                      {sess.device}
                      {sess.current && <Badge variant="success">Current</Badge>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sess.browser} · {sess.location} · {sess.lastActive}
                    </p>
                  </div>
                  {!sess.current && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => revokeSession(sess.id)}
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

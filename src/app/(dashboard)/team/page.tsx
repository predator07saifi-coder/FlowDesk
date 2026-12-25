"use client";

import { useMemo, useState } from "react";
import { Mail, MoreHorizontal, Trash2, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { SearchInput } from "@/components/shared/SearchFilter";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { RoleBadge } from "@/components/shared/StatusBadge";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { InviteMemberModal } from "@/components/team/InviteMemberModal";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import type { User, UserRole } from "@/types";

const ROLES: UserRole[] = ["Owner", "Admin", "Member"];

export default function TeamPage() {
  const users = useFlowDeskStore((s) => s.users);
  const tasks = useFlowDeskStore((s) => s.tasks);
  const pendingInvites = useFlowDeskStore((s) => s.pendingInvites);
  const changeMemberRole = useFlowDeskStore((s) => s.changeMemberRole);
  const removeMember = useFlowDeskStore((s) => s.removeMember);
  const cancelInvite = useFlowDeskStore((s) => s.cancelInvite);

  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [removingUser, setRemovingUser] = useState<User | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.jobTitle.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Manage workspace members, roles, and pending invitations."
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Invite Member
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Members"
          value={users.length}
          change="Active workspace seats"
          trend="neutral"
          icon={Users}
        />
        <StatCard
          title="Pending Invitations"
          value={pendingInvites.length}
          change="Awaiting acceptance"
          trend="neutral"
          icon={Mail}
          iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
        <StatCard
          title="Assigned Tasks"
          value={tasks.length}
          change="Across all members"
          trend="up"
          icon={UserPlus}
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search members by name, email, or title..."
        className="w-full sm:w-80"
      />

      {/* Members table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Department</th>
              <th className="px-3 py-3">Assigned tasks</th>
              <th className="px-3 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((member) => {
              const assignedCount = tasks.filter((t) => t.assigneeId === member.id).length;
              return (
                <tr key={member.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setViewingUser(member)}
                      className="flex items-center gap-3 text-left"
                    >
                      <UserAvatar user={member} size="sm" />
                      <div>
                        <p className="font-semibold text-foreground hover:text-primary">
                          {member.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <RoleBadge role={member.role} />
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {member.department ?? "—"}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground">
                    {assignedCount}
                  </td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">
                    {formatDate(member.joinDate, "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          aria-label={`Manage ${member.name}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onClick={() => setViewingUser(member)}>
                          View details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                          Change role
                        </DropdownMenuLabel>
                        {ROLES.filter((r) => r !== member.role).map((role) => (
                          <DropdownMenuItem
                            key={role}
                            onClick={() => changeMemberRole(member.id, role)}
                          >
                            Set as {role}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setRemovingUser(member)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pending invitations */}
      {pendingInvites.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Pending Invitations</CardTitle>
            <CardDescription>Invitations waiting to be accepted (mock)</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {pendingInvites.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{inv.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Invited {formatRelativeTime(inv.invitedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">{inv.role}</Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => cancelInvite(inv.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                    Revoke
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Member details modal */}
      <Dialog open={Boolean(viewingUser)} onOpenChange={(o) => !o && setViewingUser(null)}>
        <DialogContent className="max-w-md">
          {viewingUser && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <UserAvatar user={viewingUser} size="lg" />
                  <div>
                    <DialogTitle>{viewingUser.name}</DialogTitle>
                    <DialogDescription>{viewingUser.jobTitle}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-3 text-sm pt-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground">{viewingUser.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Role</span>
                  <RoleBadge role={viewingUser.role} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department</span>
                  <span className="text-foreground">{viewingUser.department ?? "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="text-foreground">{formatDate(viewingUser.joinDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Assigned tasks</span>
                  <span className="font-semibold text-foreground">
                    {tasks.filter((t) => t.assigneeId === viewingUser.id).length}
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <InviteMemberModal open={inviteOpen} onOpenChange={setInviteOpen} />

      <ConfirmationDialog
        open={Boolean(removingUser)}
        onOpenChange={(open) => !open && setRemovingUser(null)}
        title="Remove team member?"
        description={`Remove ${removingUser?.name ?? ""} from the mock workspace?`}
        confirmLabel="Remove member"
        onConfirm={() => {
          if (removingUser) removeMember(removingUser.id);
        }}
      />
    </div>
  );
}

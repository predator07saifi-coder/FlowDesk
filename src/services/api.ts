/**
 * API-ready mock service layer.
 * Replace these functions with real HTTP calls (e.g. fetch/axios)
 * once a backend API is available.
 */
import type { Project, Task, User } from "@/types";

export interface ApiResult<T> {
  data: T;
  ok: true;
}

const delay = (ms = 120): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const flowDeskService = {
  async simulateAuth(email: string): Promise<ApiResult<{ email: string }>> {
    await delay(450);
    return { ok: true, data: { email } };
  },

  async simulatePasswordReset(email: string): Promise<ApiResult<{ sent: boolean; email: string }>> {
    await delay(450);
    return { ok: true, data: { sent: true, email } };
  },

  async fetchProjectsSnapshot(projects: Project[]): Promise<ApiResult<Project[]>> {
    await delay(80);
    return { ok: true, data: projects };
  },

  async fetchTasksSnapshot(tasks: Task[]): Promise<ApiResult<Task[]>> {
    await delay(80);
    return { ok: true, data: tasks };
  },

  async fetchTeamSnapshot(users: User[]): Promise<ApiResult<User[]>> {
    await delay(80);
    return { ok: true, data: users };
  },
};

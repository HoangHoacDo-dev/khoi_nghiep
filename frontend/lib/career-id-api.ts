const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5080";
const csrfHeaderName = "X-CSRF-TOKEN";

export type CurrentUser = {
  userId: string;
  email: string | null;
  roles: string[];
};

export type RegistrationResult = {
  message: string;
  emailConfirmationRequired: boolean;
};

export type TimelineEntryType =
  | "CourseProject"
  | "PersonalProject"
  | "Internship"
  | "WorkExperience"
  | "ClubActivity"
  | "Competition"
  | "Certificate"
  | "Achievement"
  | "Volunteer"
  | "Other";

export type TimelineEntry = {
  id: string;
  type: TimelineEntryType;
  title: string;
  description: string;
  context: string;
  roleDescription: string;
  contribution: string;
  outcome: string;
  startDate: string;
  endDate: string | null;
  academicYear: number | null;
  semester: number | null;
  status: string;
  verificationStatus: string;
  visibility: string;
  revisionNumber: number;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type PagedTimelineEntries = {
  items: TimelineEntry[];
  page: number;
  pageSize: number;
  totalCount: number;
};

export type TimelineEntryDraft = {
  type: TimelineEntryType;
  title: string;
  startDate: string;
  description: string;
  contribution: string;
  context?: string;
  roleDescription?: string;
  outcome?: string;
  endDate?: string | null;
  academicYear?: number | null;
  semester?: number | null;
};

type AntiforgeryResponse = {
  requestToken: string | null;
};

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function fetchApi(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Không thể kết nối API CareerID. Hãy kiểm tra backend tại http://localhost:5080.");
    }
    throw error;
  }
}

async function getAntiforgeryToken(): Promise<string> {
  const response = await fetchApi(`${apiBaseUrl}/api/v1/auth/csrf`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Không thể kết nối an toàn với máy chủ. Vui lòng thử lại.");
  }

  const result = (await response.json()) as AntiforgeryResponse;
  if (!result.requestToken) {
    throw new Error("Máy chủ không cung cấp mã bảo mật cho yêu cầu.");
  }
  return result.requestToken;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    headers.set(csrfHeaderName, await getAntiforgeryToken());
  }

  const response = await fetchApi(`${apiBaseUrl}${path}`, {
    ...init,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { title?: string; detail?: string; errors?: Record<string, string[]> }
      | null;
    const validationMessages = body?.errors
      ? Object.values(body.errors).flat().join(" ")
      : "";
    throw new ApiRequestError(
      validationMessages ||
        body?.detail ||
        body?.title ||
        `Yêu cầu thất bại (${response.status}).`,
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  return request<CurrentUser>("/api/v1/auth/me");
}

export async function login(email: string, password: string): Promise<void> {
  await request<void>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  await getAntiforgeryToken();
}

export async function register(
  email: string,
  password: string,
): Promise<RegistrationResult> {
  return request<RegistrationResult>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await request<void>("/api/v1/auth/logout", { method: "POST" });
}

export async function requestPasswordReset(email: string): Promise<void> {
  await request<void>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function confirmEmail(userId: string, token: string): Promise<void> {
  await request<void>("/api/v1/auth/confirm-email", {
    method: "POST",
    body: JSON.stringify({ userId, token }),
  });
}

export async function resetPassword(
  email: string,
  token: string,
  newPassword: string,
): Promise<void> {
  await request<void>("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, token, newPassword }),
  });
}

export async function getTimelineEntries(
  page = 1,
  pageSize = 20,
): Promise<PagedTimelineEntries> {
  return request<PagedTimelineEntries>(
    `/api/v1/me/timeline-entries?page=${page}&pageSize=${pageSize}`,
  );
}

export async function createTimelineEntry(
  draft: TimelineEntryDraft,
): Promise<TimelineEntry> {
  return request<TimelineEntry>("/api/v1/me/timeline-entries", {
    method: "POST",
    body: JSON.stringify(draft),
  });
}

export async function updateTimelineEntry(
  entryId: string,
  draft: TimelineEntryDraft,
): Promise<TimelineEntry> {
  return request<TimelineEntry>(`/api/v1/me/timeline-entries/${entryId}`, {
    method: "PUT",
    body: JSON.stringify({ ...draft, changeNote: "Cập nhật từ bảng điều khiển" }),
  });
}

export async function archiveTimelineEntry(entryId: string): Promise<TimelineEntry> {
  return request<TimelineEntry>(`/api/v1/me/timeline-entries/${entryId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ changeNote: "Lưu trữ từ bảng điều khiển" }),
  });
}

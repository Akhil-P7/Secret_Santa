import { formatInr, formatList } from "./format";
import type { DrawImpossibleData } from "./types";

export const ERROR_CODES = [
  "NOT_SIGNED_IN",
  "VALIDATION",
  "GROUP_NOT_FOUND",
  "NOT_MEMBER",
  "NOT_ORGANISER",
  "CONFLICT",
  "NOT_IMPLEMENTED",
  "GROUP_LOCKED",
  "GROUP_FULL",
  "OVER_BUDGET",
  "WISH_LOCKED",
  "ADDRESS_LOCKED",
  "ORGANISER_CANNOT_LEAVE",
  "DRAW_IMPOSSIBLE",
  // Codes from the original stubs, kept until the new schema deploys.
  "FORBIDDEN",
  "INVALID_INPUT",
  // Client-side codes.
  "NETWORK",
  "UNKNOWN",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly data: unknown;
  readonly serverMessage: string | null;

  constructor(code: string, serverMessage?: string | null, data?: unknown) {
    const known = (ERROR_CODES as readonly string[]).includes(code) ? (code as ErrorCode) : "UNKNOWN";
    super(serverMessage || code);
    this.name = "ApiError";
    this.code = known;
    this.serverMessage = serverMessage ?? null;
    this.data = data ?? null;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

export type ErrorContext = {
  /** Group budget (final) or top of the range before lock. */
  budget?: number | null;
};

function drawNames(data: unknown): string[] {
  const d = data as Partial<DrawImpossibleData> | null;
  return Array.isArray(d?.blockedGivers) ? d.blockedGivers.filter(n => typeof n === "string") : [];
}

/** A short, kind sentence for any error. Never shows raw server text for known codes. */
export function friendlyMessage(error: unknown, ctx: ErrorContext = {}): string {
  const e = isApiError(error) ? error : new ApiError(error instanceof TypeError ? "NETWORK" : "UNKNOWN");
  switch (e.code) {
    case "NOT_SIGNED_IN":
      return "Please sign in again to continue.";
    case "VALIDATION":
    case "INVALID_INPUT":
      return "Something in the form doesn't look right. Check the highlighted fields and try again.";
    case "GROUP_NOT_FOUND":
      return "We couldn't find that group. The link may be old or mistyped.";
    case "NOT_MEMBER":
      return "You're not in this group. Ask the organiser for an invite link.";
    case "NOT_ORGANISER":
    case "FORBIDDEN":
      return "Only the organiser can do that.";
    case "CONFLICT":
      return "Someone else just changed this. Try again.";
    case "NOT_IMPLEMENTED":
      return "This part isn't ready yet. Check back soon!";
    case "GROUP_LOCKED":
      return "This group is locked. The draw has happened.";
    case "GROUP_FULL":
      return "This group is full (50 people). Ask the organiser to start another.";
    case "OVER_BUDGET":
      return ctx.budget != null ? `That's above the group budget of ${formatInr(ctx.budget)}.` : "That's above the group budget.";
    case "WISH_LOCKED":
      return "Your Santa is already on this one, so it can't be changed.";
    case "ADDRESS_LOCKED":
      return "Your gift is already on its way, so the address can't change now. Contact the courier if you've moved.";
    case "ORGANISER_CANNOT_LEAVE":
      return "Organisers can't leave their own group.";
    case "DRAW_IMPOSSIBLE": {
      const names = drawNames(e.data);
      return names.length
        ? `These people can't be matched: ${formatList(names)}. Remove a rule or invite more people.`
        : "Nobody can be matched with these rules. Remove a rule or invite more people.";
    }
    case "NETWORK":
      return "You seem to be offline. Check your connection and try again.";
    default:
      return "Something went wrong on our side. Please try again.";
  }
}

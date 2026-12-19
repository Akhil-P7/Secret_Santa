// Live adapter: calls the Amplify Data custom operations. The client builds each operation's GraphQL
// from amplify_outputs.json at runtime, so an operation works here as soon as it is deployed.

import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";
import { configureAmplify } from "./amplify";
import { ApiError } from "./errors";
import { QUERY_OPS, type OperationName, type Operations } from "./types";

type RawResult = { code?: string | null; message?: string | null; data?: unknown } | null;
type RawResponse = { data?: RawResult; errors?: { message?: string; errorType?: string }[] };
type RawOp = (args?: Record<string, unknown>, options?: Record<string, unknown>) => Promise<RawResponse>;

let client: ReturnType<typeof generateClient<Schema>> | null = null;

function getClient() {
  configureAmplify();
  client ??= generateClient<Schema>({ authMode: "userPool" });
  return client;
}

function parsePayload(value: unknown): unknown {
  if (typeof value !== "string") return value ?? null;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function authError(e: unknown) {
  const name = (e as { name?: string } | null)?.name ?? "";
  return /NoValidAuthTokens|UserUnAuthenticated|NotAuthorized|Unauthorized/i.test(name);
}

async function call(op: OperationName, args: Record<string, unknown> = {}): Promise<unknown> {
  const c = getClient();
  const namespace = (QUERY_OPS.has(op) ? c.queries : c.mutations) as unknown as Record<string, RawOp | undefined>;
  const fn = namespace[op];
  if (!fn) throw new ApiError("NOT_IMPLEMENTED", `${op} is not deployed yet`);

  let res: RawResponse;
  try {
    res = await fn(args);
  } catch (e) {
    // Amplify throws the GraphQL response for some failures.
    const maybe = e as RawResponse;
    if (maybe && Array.isArray(maybe.errors)) res = maybe;
    else if (authError(e)) throw new ApiError("NOT_SIGNED_IN");
    else throw new ApiError("NETWORK", e instanceof Error ? e.message : String(e));
  }

  if (res.errors?.length && !res.data) {
    const first = res.errors[0];
    if (/Unauthorized|UnauthorizedException/i.test(first.errorType ?? first.message ?? "")) throw new ApiError("NOT_SIGNED_IN", first.message);
    if (/Validation|MalformedHttpRequest/i.test(first.errorType ?? "")) throw new ApiError("VALIDATION", first.message);
    throw new ApiError("UNKNOWN", first.message);
  }

  const result = res.data;
  if (!result) throw new ApiError("UNKNOWN", "Empty response");
  if (result.code) throw new ApiError(result.code, result.message, parsePayload(result.data));
  return parsePayload(result.data);
}

/** One function per operation; each casts the parsed payload to the contract type. */
export const live = new Proxy({} as Operations, {
  get(_target, prop: string) {
    return (args?: Record<string, unknown>) => call(prop as OperationName, args ?? {});
  },
});

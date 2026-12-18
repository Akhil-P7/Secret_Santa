import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["removeMember"]["functionHandler"] = async event =>
  authorizeStub("removeMember", event.identity, event.arguments);

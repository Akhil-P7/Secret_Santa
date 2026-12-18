import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["listGroupMembers"]["functionHandler"] = async event =>
  authorizeStub("listGroupMembers", event.identity, event.arguments);

import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["listMyGroups"]["functionHandler"] = async event =>
  authorizeStub("listMyGroups", event.identity, event.arguments);

import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["addExclusion"]["functionHandler"] = async event =>
  authorizeStub("addExclusion", event.identity, event.arguments);

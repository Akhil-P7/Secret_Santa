import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["removeExclusion"]["functionHandler"] = async event =>
  authorizeStub("removeExclusion", event.identity, event.arguments);

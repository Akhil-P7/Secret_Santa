import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["updateDisplayName"]["functionHandler"] = async event =>
  authorizeStub("updateDisplayName", event.identity, event.arguments);

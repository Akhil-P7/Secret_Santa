import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["askQuestion"]["functionHandler"] = async event =>
  authorizeStub("askQuestion", event.identity, event.arguments);

import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["runDraw"]["functionHandler"] = async event =>
  authorizeStub("runDraw", event.identity, event.arguments);

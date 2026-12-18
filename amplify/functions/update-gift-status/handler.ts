import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["updateGiftStatus"]["functionHandler"] = async event =>
  authorizeStub("updateGiftStatus", event.identity, event.arguments);

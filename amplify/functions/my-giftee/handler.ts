import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["myGiftee"]["functionHandler"] = async event =>
  authorizeStub("myGiftee", event.identity, event.arguments);

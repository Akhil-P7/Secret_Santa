import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["revealSanta"]["functionHandler"] = async event =>
  authorizeStub("revealSanta", event.identity, event.arguments);

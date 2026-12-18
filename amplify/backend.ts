import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource";
import { data } from "./data/resource";

const backend = defineBackend({ auth, data });
// Email verification at registration and password sign-in both fit Cognito Lite.
backend.auth.resources.cfnResources.cfnUserPool.userPoolTier = "LITE";

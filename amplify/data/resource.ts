import { a, defineData, type ClientSchema } from "@aws-amplify/backend";

const schema = a.schema({
  Wish: a.model({ title: a.string().required(), userId: a.id().required() })
    .authorization(allow => [allow.ownerDefinedIn("userId").identityClaim("sub").to(["read"])])
    .disableOperations(["mutations", "subscriptions"]),
});

export type Schema = ClientSchema<typeof schema>;
export const data = defineData({ schema, authorizationModes: { defaultAuthorizationMode: "userPool" } });

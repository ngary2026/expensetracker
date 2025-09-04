import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  // Existing Todo model (keep if still needed)
  Todo: a
    .model({
      content: a.string(),
      isDone: a.boolean(),
    })
    .authorization((allow) => [allow.owner()]),

  // New Expense model to match the frontend
  Expense: a
    .model({
      name: a.string().required(),
      amount: a.float().required(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});

import type { CollectionConfig, CollectionBeforeOperationHook } from "payload";

// Check if this is the first user being created (bootstrap scenario)
const beforeOperation: CollectionBeforeOperationHook = async ({
  operation,
  req,
}) => {
  if (operation === "create") {
    const { payload } = req;
    const existingUsers = await payload.find({
      collection: "users",
      limit: 1,
    });
    // Allow creation if no users exist yet (first-user bootstrap)
    if (existingUsers.totalDocs === 0) {
      // Set flag to indicate this is bootstrap
      req.context = { ...req.context, isBootstrap: true };
    }
  }
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "email",
    description: "Admin user management for PayloadCMS",
  },
  hooks: {
    beforeOperation: [beforeOperation],
  },
  access: {
    // Only admins can create users, OR allow first-user bootstrap
    create: ({ req: { user, context } }) =>
      user?.role === "admin" || context?.isBootstrap === true,
    read: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        {
          label: "Administrator",
          value: "admin",
        },
        {
          label: "Editor",
          value: "editor",
        },
        {
          label: "Viewer",
          value: "viewer",
        },
      ],
    },
  ],
};

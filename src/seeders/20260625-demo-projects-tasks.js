"use strict";

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();

    // Create user
    await queryInterface.bulkInsert("users", [
      {
        name: "Ahmed Mohamed",
        email: "ahmed@example.com",
        // كلمة المرور مشفرة لكلمة "password123"
        password:
          "$2b$12$8jQ5jQv3vD4N6J3tYvA3F.v5YhW1Y8mA4w2s6xYx5uK9j8WzL9k3K",
        createdAt: now,
        updatedAt: now
      }
    ]);

    const [users] = await queryInterface.sequelize.query(`
      SELECT id FROM users
      WHERE email = 'ahmed@example.com'
      LIMIT 1;
    `);

    const ownerId = users[0].id;

    // Create project
    await queryInterface.bulkInsert("projects", [
      {
        title: "Sample Project",
        description: "Seeded for local testing",
        status: "active",
        ownerId,
        createdAt: now,
        updatedAt: now
      }
    ]);

    const [projects] = await queryInterface.sequelize.query(`
      SELECT id FROM projects
      WHERE title = 'Sample Project'
      LIMIT 1;
    `);

    const projectId = projects[0].id;

    // Create tasks
    await queryInterface.bulkInsert("tasks", [
      {
        title: "Set up repo",
        status: "done",
        priority: "high",
        projectId,
        createdAt: now,
        updatedAt: now
      },
      {
        title: "Design DB schema",
        status: "in_progress",
        priority: "medium",
        projectId,
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("tasks", null, {});
    await queryInterface.bulkDelete("projects", null, {});
    await queryInterface.bulkDelete("users", null, {});
  }
};
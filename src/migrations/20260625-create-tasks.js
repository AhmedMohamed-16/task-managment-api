"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("tasks", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(150), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.ENUM("pending", "in_progress", "done"), allowNull: false, defaultValue: "pending" },
      priority: { type: Sequelize.ENUM("low", "medium", "high"), allowNull: false, defaultValue: "medium" },
      dueDate: { type: Sequelize.DATE, allowNull: true },
      projectId: { type: Sequelize.INTEGER, allowNull: false, references: { model: "projects", key: "id" }, onDelete: "CASCADE" },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex("tasks", ["projectId"]);
    await queryInterface.addIndex("tasks", ["status"]);
    await queryInterface.addIndex("tasks", ["priority"]);
  },
  down: async (queryInterface) => queryInterface.dropTable("tasks")
};
require('dotenv').config();
const connectDB = require('../config/db');
const Role = require('../models/Role');

const DEFAULT_ROLES = [
  {
    name: 'Admin',
    description: 'Full access to projects, tasks, users, and RBAC roles.',
    permissions: [
      'view_dashboard',
      'view_projects',
      'create_project',
      'edit_project',
      'delete_project',
      'assign_task',
      'update_own_task',
      'view_team',
      'manage_users',
      'manage_roles',
    ],
  },
  {
    name: 'Project Manager',
    description: 'Creates projects, assigns tasks, and manages team workflows.',
    permissions: [
      'view_dashboard',
      'view_projects',
      'create_project',
      'edit_project',
      'assign_task',
      'update_own_task',
      'view_team',
    ],
  },
  {
    name: 'Member',
    description: 'Views assigned projects and updates personal task progress.',
    permissions: [
      'view_dashboard',
      'view_projects',
      'update_own_task',
    ],
  },
];

async function seed() {
  try {
    await connectDB();
    for (const r of DEFAULT_ROLES) {
      await Role.findOneAndUpdate(
        { name: r.name },
        { $set: r },
        { upsert: true, new: true }
      );
    }
    console.log('Default RBAC roles seeded into zenflow.roles.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
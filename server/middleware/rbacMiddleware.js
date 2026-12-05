const Role = require('../models/Role');

const FALLBACK_ROLE_PERMISSIONS = {
  Admin: [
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
  'Project Manager': [
    'view_dashboard',
    'view_projects',
    'create_project',
    'edit_project',
    'assign_task',
    'update_own_task',
    'view_team',
  ],
  Member: [
    'view_dashboard',
    'view_projects',
    'update_own_task',
  ],
};

function authorizePermission(requiredPermission) {
  return async (req, res, next) => {
    try {
      const userRoleName = req.user?.role;
      if (!userRoleName) {
        return res.status(403).json({ message: 'Forbidden: Role is missing.' });
      }

      const roleDoc = await Role.findOne({ name: userRoleName });
      const permissions =
        roleDoc?.permissions?.length > 0
          ? roleDoc.permissions
          : FALLBACK_ROLE_PERMISSIONS[userRoleName] || [];

      if (!permissions.includes(requiredPermission)) {
        return res.status(403).json({
          message: `Forbidden: Role "${userRoleName}" lacks "${requiredPermission}" permission.`,
        });
      }

      next();
    } catch (err) {
      return res.status(500).json({ message: 'RBAC check failed.' });
    }
  };
}

module.exports = { authorizePermission };
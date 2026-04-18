import * as userService from './user.service.js';

export async function getAllUsers(req, res, next) {
  try {
    const result = await userService.getAllUsers(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateRole(req, res, next) {
  try {
    const user = await userService.updateUserRole(req.params.id, req.body.role, req.user, req);
    res.json({ message: 'Role updated successfully', user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await userService.getMe(req.user.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

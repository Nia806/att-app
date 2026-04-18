import * as authService from './auth.service.js';

export async function signup(req, res, next) {
  try {
    const user = await authService.signup(req.body, req);
    res.status(201).json({ message: 'Account created successfully', user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.login(req.body, req);
    res.json({ message: 'Login successful', ...result });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const result = await authService.refreshTokens(req.body.refreshToken);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    await authService.logout(req.body.refreshToken);
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

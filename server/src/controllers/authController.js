const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');

class AuthController {
  async register(req, res, next) {
    try {
      const { name, email, password, role, department } = req.body;
      const result = await authService.register({ name, email, password, role, department });
      return successResponse(res, result, 'Registration successful', 201);
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      return successResponse(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await authService.getProfile(req.user._id);
      return successResponse(res, user, 'Profile fetched successfully');
    } catch (err) {
      next(err);
    }
  }

  async logout(req, res) {
    return successResponse(res, { loggedOut: true }, 'Logged out successfully');
  }
}

module.exports = new AuthController();

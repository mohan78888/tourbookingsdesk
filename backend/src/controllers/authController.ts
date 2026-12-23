import { Request, Response } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import jwt from 'jsonwebtoken';
import { AuthRequest, extractToken, JwtPayload } from '../middleware/auth.js';
import * as authService from '../services/authService.js';
import env from '../config/env.js';

const isHttpsRequest = (req: Request): boolean => {
  return req.secure;
};

/**
 * Attaches a secure HttpOnly JWT cookie to the response.
 * XSS immune (JavaScript cannot access it) with CSRF Lax protection.
 */
const setAuthCookie = (req: Request, res: Response, token: string): void => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
};

export const signup = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.registerUser(req.body);
  setAuthCookie(req, res, result.token);
  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    user: result.user,
  });
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.loginUser(req.body);
  setAuthCookie(req, res, result.token);
  res.status(200).json({
    success: true,
    message: 'Login successful',
    user: result.user,
  });
});

export const googleLogin = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.loginWithGoogle(req.body.idToken);
  setAuthCookie(req, res, result.token);
  res.status(200).json({
    success: true,
    message: 'Google login successful',
    user: result.user,
  });
});

export const socialLogin = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.handleSocialLogin({ idToken: req.body.idToken });
  setAuthCookie(req, res, result.token);
  res.status(200).json({
    success: true,
    message: 'Social login successful',
    user: result.user,
  });
});

export const logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
      if (decoded?.id) {
        await authService.revokeUserTokens(decoded.id);
      }
    } catch {
      // Ignore invalid/expired token during logout
    }
  }
  res.clearCookie('token', {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: 'lax',
    path: '/',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.forgotPassword(req.body.email);
  res.status(200).json({
    success: true,
    message: result.message,
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  setAuthCookie(req, res, result.token);
  res.status(200).json({
    success: true,
    message: result.message,
    user: result.user,
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, message: 'Unauthorized. User ID not found in token.' });
    return;
  }
  const userProfile = await authService.getUserProfile(userId);
  res.status(200).json({
    success: true,
    user: userProfile,
  });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, message: 'Unauthorized. User ID not found in token.' });
    return;
  }
  const updatedUser = await authService.updateUserProfile(userId, req.body);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: updatedUser,
  });
});

import express from 'express';
import * as authController from '../controllers/authController.js';
import validateMiddleware from '../middlewares/validateMiddleware.js';
import { registerSchema, loginSchema } from '../validations/authValidation.js';
import authenticateJWT from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', validateMiddleware(registerSchema), authController.register);
router.post('/login', validateMiddleware(loginSchema), authController.login);
router.post('/logout', authenticateJWT, authController.logout);
router.post('/refresh', authController.refreshToken);
router.get('/me', authenticateJWT, authController.getMe);

export default router;

import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes';
import departmentRoutes from '../modules/department/department.routes';
import rolesRoutes from '../modules/roles/roles.routes';

const router = Router();

// Health check / root route
router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Feature modules
router.use('/auth', authRouter);
router.use('/department', departmentRoutes);
router.use('/roles', rolesRoutes);

export default router;

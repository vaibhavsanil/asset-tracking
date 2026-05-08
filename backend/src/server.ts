import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'express-async-errors';

import { login, getMe } from './controllers/authController';
import { 
  getUsers, createUser, updateUser, deleteUser,
  getDepartments, createDepartment, updateDepartment, deleteDepartment 
} from './controllers/adminController';

import { authenticateToken, authorizeRole } from './middleware/authMiddleware';
import { auditLog } from './middleware/auditMiddleware';
import { UserRole } from './types';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Public Routes ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', login);

// --- Protected Routes ---
app.use('/api', authenticateToken);

// Auth Profile
app.get('/api/auth/me', getMe);

// --- Admin Routes (Super Admin Only) ---
const adminAuth = authorizeRole([UserRole.SUPER_ADMIN]);

// Asset Management
import { 
  getAssets, getAssetById, createAsset, updateAsset, deleteAsset 
} from './controllers/assetController';

// User Management
app.get('/api/admin/users', adminAuth, getUsers);
app.post('/api/admin/users', adminAuth, auditLog('User'), createUser);
app.put('/api/admin/users/:id', adminAuth, auditLog('User'), updateUser);
app.delete('/api/admin/users/:id', adminAuth, auditLog('User'), deleteUser);

// Department Management
app.get('/api/admin/departments', adminAuth, getDepartments);
app.post('/api/admin/departments', adminAuth, auditLog('Department'), createDepartment);
app.put('/api/admin/departments/:id', adminAuth, auditLog('Department'), updateDepartment);
app.delete('/api/admin/departments/:id', adminAuth, auditLog('Department'), deleteDepartment);

// Assets (Super Admin & Asset Manager)
const assetAuth = authorizeRole([UserRole.SUPER_ADMIN, UserRole.ASSET_MANAGER]);

app.get('/api/assets', assetAuth, getAssets);
app.get('/api/assets/:id', assetAuth, getAssetById);
app.post('/api/assets', assetAuth, auditLog('Asset'), createAsset);
app.put('/api/assets/:id', assetAuth, auditLog('Asset'), updateAsset);
app.delete('/api/assets/:id', assetAuth, auditLog('Asset'), deleteAsset);


// --- Error Handling ---
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

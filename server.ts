import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
// In this environment, we can usually initialize without explicit credentials 
// if running in a Google Cloud environment with appropriate service account
if (admin.apps.length === 0) {
  admin.initializeApp();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/admin/create-user', async (req, res) => {
    const { email, password, displayName, role } = req.body;

    try {
      // Create user in Firebase Auth
      const userRecord = await admin.auth().createUser({
        email,
        password: password || 'TempPass123!',
        displayName,
      });

      // Set custom claims for role-based access if needed
      await admin.auth().setCustomUserClaims(userRecord.uid, { role });

      res.status(201).json({ 
        uid: userRecord.uid,
        message: 'User created successfully in Firebase Auth' 
      });
    } catch (error: any) {
      console.error('Error creating user:', error);
      res.status(500).json({ error: error.message || 'Failed to create user' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

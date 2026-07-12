import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import apiHandler from '../api/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const app = express();

app.use(express.json());
app.use('/api', apiHandler);

app.use(express.static(distDir));
app.use((req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = process.env.PORT || 3001;
const server = app.listen(port, () => {
  console.log(`Beijing Coffee Guide running on port ${port}`);
});

export { app, server };

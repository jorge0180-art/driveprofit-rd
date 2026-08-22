import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const required = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'ALLOWED_ORIGIN'];
const missing = required.filter((key) => !process.env[key] || process.env[key].includes('REEMPLAZA'));
if (missing.length) throw new Error(`Faltan variables de entorno: ${missing.join(', ')}`);

const app = express();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.ALLOWED_ORIGIN, methods: ['GET', 'POST'], credentials: false }));
app.use(express.json({ limit: '10kb', strict: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-8', legacyHeaders: false }));

const auth = async (req, res, next) => {
  const token = req.header('authorization')?.match(/^Bearer ([A-Za-z0-9._-]+)$/)?.[1];
  if (!token) return res.status(401).json({ error: 'Autenticación requerida.' });
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: 'Sesión no válida.' });
  req.user = user;
  next();
};

const feedbackSchema = z.object({
  message: z.string().trim().min(4).max(500)
    .refine((value) => !/[<>`]|javascript:|data:text\/html|\b(eval|script|onerror|onload)\b/i.test(value), 'Texto no permitido.'),
}).strict();

const endpointLimit = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/dashboard', auth, (_req, res) => res.json({ currency: 'DOP', currencySymbol: 'RD$', distanceUnit: 'km' }));
app.post('/api/feedback', endpointLimit, auth, (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Datos inválidos.', details: parsed.error.flatten().fieldErrors });
  // Guardar en la base de datos se añadirá mediante Supabase RLS; nunca se ejecuta el texto recibido.
  res.status(201).json({ accepted: true, message: parsed.data.message });
});

app.use(express.static(path.join(root, 'outputs'), { extensions: ['html'], index: 'driveprofit-demo.html' }));
app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError) return res.status(400).json({ error: 'JSON inválido.' });
  console.error('Error interno:', error.message);
  res.status(500).json({ error: 'Error interno.' });
});

app.listen(Number(process.env.PORT || 3000), () => console.log(`DriveProfit RD en http://localhost:${process.env.PORT || 3000}`));


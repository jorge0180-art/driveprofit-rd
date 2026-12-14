# DriveProfit RD

Panel SaaS para ayudar a conductores de República Dominicana a medir la rentabilidad de sus viajes en RD$ y kilómetros.

## Ejecutar localmente

1. Crea un proyecto de Supabase y habilita Supabase Auth.
2. Copia `.env.example` a `.env` y escribe las variables reales solo en ese archivo.
3. Ejecuta `npm install` y luego `npm run dev`.
4. Abre `http://localhost:3000`.

## Controles incorporados

- Autenticación delegada a Supabase Auth.
- Secretos aislados en variables de entorno.
- Validación estricta de solicitudes y tamaño máximo de JSON.
- Rate limiting global y específico para acciones sensibles.
- Helmet, CORS restringido y respuestas de error sin información sensible.

## Publicación

La [demo pública de GitHub Pages](https://jorge0180-art.github.io/driveprofit-rd/) muestra la interfaz estática. Para probar las rutas de la API y su integración con Supabase, ejecuta el servidor local con la configuración descrita arriba.


# Seguridad

## Secretos

Las claves no se escriben en código. Se cargan desde `.env`, que está ignorado por Git. Usa `.env.example` como plantilla. Si una clave llega a exponerse, revócala en el proveedor antes de continuar.

## Autenticación

La API valida cada token mediante `supabase.auth.getUser(token)`. No almacena contraseñas ni implementa un sistema de login propio. En Supabase, activa RLS en toda tabla y crea políticas que restrinjan las filas al `auth.uid()` del propietario.

## Entradas

Los cuerpos JSON tienen límite de 10 KB y se validan con esquemas estrictos. Los campos desconocidos, HTML, pseudocomandos y patrones de ejecución se rechazan. Esto es defensa en profundidad: el contenido también debe codificarse al renderizarse y nunca evaluarse como HTML o JavaScript.

## Abuso

Todas las rutas tienen límite global (100 solicitudes/15 min/IP). Las rutas sensibles añaden límites más estrictos (10/min/IP). Para producción distribuida, el almacén de rate limiting debe ser Redis/Upstash, no la memoria del proceso.

## Cabeceras y CORS

Helmet añade cabeceras de protección. CORS permite exclusivamente el origen configurado en `ALLOWED_ORIGIN`.


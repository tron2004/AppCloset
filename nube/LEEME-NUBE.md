# Nube de Fery's (Supabase, plan gratuito)

El celular siempre guarda primero; la nube es la copia que se actualiza sola. Mientras `NUBE` en `js/base.js` esté vacía, la app funciona igual que siempre y no muestra nada de esto.

## Lo que se hace una sola vez

1. Crea una cuenta en https://supabase.com y un proyecto nuevo. Guarda la contraseña de la base; la app no la usa.
2. **SQL Editor** → pega todo `nube/esquema.sql` → **Run**.
3. **Authentication → Sign In / Providers** → apaga **Allow new users to sign up** (las cuentas las creas tú).
4. **Authentication → Users → Add user → Create new user**: correo y contraseña de cada persona, con **Auto Confirm User** marcado. No uses *Send invitation*: esa opción crea la cuenta sin contraseña y no sirve para entrar aquí. Cada quien puede cambiar su contraseña desde Ajustes.
5. Copia la dirección del proyecto (`https://….supabase.co`) y, en **Settings → API Keys**, la clave **publishable** (`sb_publishable_…`). Van en `NUBE` de `js/base.js`.

La clave **secret** o `service_role` nunca se comparte ni se pone en la app. La publishable sí puede ser pública: lo que protege los datos son las reglas de `esquema.sql`.

## Cómo funciona

- Se suben prendas, looks, diario, inspiración, gustos y ajustes. El chat no se sube.
- Con dos teléfonos gana el último cambio de cada prenda, no de todo el closet.
- La primera vez se une lo del teléfono con lo de la nube; si algo está en los dos lados, se queda lo de la nube.
- Cada persona solo ve lo suyo. Quien administra el proyecto de Supabase sí podría ver los datos.
- Si el proyecto se pausa por falta de uso, se reactiva desde Supabase; mientras tanto la app sigue con lo del teléfono.

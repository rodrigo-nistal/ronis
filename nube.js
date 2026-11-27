// Cuenta y sincronización con Supabase (proyecto propio del usuario).
// La URL y la clave «publishable/anon» son públicas por diseño: lo que protege los datos son las reglas RLS de supabase.sql.
const SUPABASE_URL = 'https://glsizgalfcyeypaczaaj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_N00wtsrSHTscDSmgY7VXEQ_WGH4G2AB';
const SDK = 'https://esm.sh/@supabase/supabase-js@2.119.0';

export const nubeConfigurada = () => Boolean(SUPABASE_URL && SUPABASE_KEY);

let cliente;
async function sb() {
  if (!cliente) {
    const { createClient } = await import(SDK); // carga perezosa: sin cuenta, la app no la necesita
    cliente = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ronis-sesion' } });
  }
  return cliente;
}

export async function usuario() {
  const { data } = await (await sb()).auth.getSession();
  return data.session?.user ?? null;
}

export async function entrar(email, password) {
  const { data, error } = await (await sb()).auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

// Devuelve el usuario si queda dentro, o null si Supabase pide confirmar el email primero.
export async function crearCuenta(email, password) {
  const { data, error } = await (await sb()).auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
  if (error) throw error;
  return data.session ? data.user : null;
}

export async function salir() {
  await (await sb()).auth.signOut();
}

// Una fila por usuario: { estado (todo S en JSON), actualizado }.
export async function bajar() {
  const { data, error } = await (await sb()).from('datos').select('estado, actualizado').maybeSingle();
  if (error) throw error;
  return data;
}

export async function subir(estado, actualizado) {
  const u = await usuario();
  if (!u) return false;
  const { error } = await (await sb()).from('datos').upsert({ user_id: u.id, estado, actualizado });
  if (error) throw error;
  return true;
}

export function mensajeNube(e) {
  if (!navigator.onLine) return 'Sin conexión. Lo intento de nuevo cuando vuelva internet.';
  return {
    invalid_credentials: 'Email o contraseña incorrectos.',
    email_not_confirmed: 'Confirma tu email: revisa tu correo y pulsa el enlace.',
    user_already_exists: 'Ya hay una cuenta con ese email. Entra con tu contraseña.',
    weak_password: 'La contraseña es muy débil: usa al menos 8 caracteres.',
    over_email_send_rate_limit: 'Demasiados intentos. Espera unos minutos.',
    over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
    validation_failed: 'Revisa el email.',
  }[e?.code] || e?.message || 'No se ha podido conectar con tu cuenta.';
}

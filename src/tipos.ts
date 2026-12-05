/**
 * LOS TIPOS PÚBLICOS del envío de WhatsApp.
 *
 * Son los que devuelve el cliente de la Graph API (`src/graph.ts`): el resultado de un envío, qué hacer con un
 * error y la firma del enviador. Viven aquí (y no en un `schemas.ts` enorme) para que este repo sea una
 * LIBRERÍA consumible por CDN sin arrastrar el resto del bot.
 */

/** Resultado de un envío a la Graph API: `wamid` si Meta lo aceptó, o el error clasificado. */
export type Envio = { ok: boolean; wamid: string | null; error: string | null; codigo: number | null; intentos: number; reintentable: boolean };

/** Qué hacer con un error de Meta. */
export type Decision = { reintentar: boolean; esperaMs: number };

/** Función que manda un JSON a `/{phone_number_id}/messages`. */
export type Enviador = (iphone: string, cuerpo: Record<string, unknown>) => Promise<Envio>;

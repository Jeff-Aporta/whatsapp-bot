/**
 * EL ENTORNO DEL NODO: las variables de un fichero `CLAVE=valor` (el espejo local y el fichero del `dsh`).
 *
 * EL PARSER ES EL DEL MÓDULO COMPARTIDO (`parsearEnv` de `deno-utils/ia-gratis`, consumido por CDN con su pin por
 * SHA en el `deno.json` de este repo): una sola implementación para todo el ecosistema, no una copia por proyecto.
 * Aquí solo queda lo que es de CADA NODO: qué fichero se lee y qué se hace con sus variables.
 *
 * LA REGLA DE ESTE REPO (no del módulo): una variable SIN VALOR (`CLAVE=`) no cuenta, como si no estuviera (el
 * valor por defecto sigue mandando). Es la config del consumidor, no del módulo compartido.
 */
import { parsearEnv } from "deno-utils/ia-gratis/mod.mjs";

/** Las variables `CLAVE=valor` de un fichero de entorno (vacío si no hay fichero). */
export function leerEntorno(ruta: string): Record<string, string> {
  if (!ruta) return {};
  let crudo = "";
  try {
    crudo = Deno.readTextFileSync(ruta);
  } catch {
    return {};
  }
  const salida: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(parsearEnv(crudo))) {
    if (valor === "") continue; // la regla del bot: sin valor, no cuenta
    salida[clave] = valor;
  }
  return salida;
}

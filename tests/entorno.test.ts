/**
 * EL PARSEO DEL ENTORNO: las variables `CLAVE=valor` de un fichero de entorno.
 *
 * Lo que se comprueba es lo OBSERVABLE: qué variables salen, cuáles NO salen (las que están vacías) y qué pasa
 * cuando el fichero no existe.
 *
 *   deno task test
 */
import { assert, assertEquals } from "@std/assert";
import { leerEntorno } from "../src/entorno.ts";

/** Escribe un fichero de entorno en un directorio temporal y devuelve su ruta. */
async function entornoTemporal(contenido: string): Promise<string> {
  const dir = await Deno.makeTempDir({ prefix: "whatsapp-bot-entorno-" });
  const ruta = `${dir}/.env`;
  await Deno.writeTextFile(ruta, contenido);
  return ruta;
}

Deno.test("lee las variables con valor", async () => {
  const ruta = await entornoTemporal(["# un comentario", "WA_TOKEN=abc123", "WA_NUMERO=573000000000"].join("\n"));
  const salida = leerEntorno(ruta);
  assertEquals(salida["WA_TOKEN"], "abc123");
  assertEquals(salida["WA_NUMERO"], "573000000000");
});

Deno.test("una variable SIN VALOR no cuenta", async () => {
  const ruta = await entornoTemporal(["WA_TOKEN=abc123", "WA_VACIA="].join("\n"));
  const salida = leerEntorno(ruta);
  assertEquals(salida["WA_TOKEN"], "abc123");
  assert(!("WA_VACIA" in salida), "una variable vacía no debe salir");
});

Deno.test("los valores entre comillas pierden las comillas", async () => {
  const ruta = await entornoTemporal(['WA_UNO="valor con espacios"', "WA_DOS='otro valor'"].join("\n"));
  const salida = leerEntorno(ruta);
  assertEquals(salida["WA_UNO"], "valor con espacios");
  assertEquals(salida["WA_DOS"], "otro valor");
});

Deno.test("un `export` delante de la clave no estorba", async () => {
  const ruta = await entornoTemporal("export WA_EXPORTADA=si");
  assertEquals(leerEntorno(ruta)["WA_EXPORTADA"], "si");
});

Deno.test("un fichero que no existe (o una ruta vacía) no rompe nada", () => {
  assertEquals(leerEntorno("/no/existe/este/fichero.env"), {});
  assertEquals(leerEntorno(""), {});
});

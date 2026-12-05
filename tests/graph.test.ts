/**
 * EL CLIENTE DE LA GRAPH API: la clasificación de los errores de Meta y los cuerpos de los mensajes.
 *
 * Lo que se comprueba es lo OBSERVABLE: qué se reintenta y con qué espera, y qué cuerpo se manda para cada tipo de
 * mensaje. Ninguna llamada de red: aquí no se gasta cuota.
 *
 *   deno task test
 */
import { assert, assertEquals, assertFalse } from "@std/assert";
import { conDestinatario, cuerpoPlantilla, cuerpoTexto, decidir, esErrorDePlantilla, trocear } from "../src/graph.ts";

Deno.test("un error de plantilla NO se reintenta", () => {
  assertEquals(decidir(132000, 400, 1), { reintentar: false, esperaMs: 0 });
  assert(esErrorDePlantilla(132000));
  assertFalse(esErrorDePlantilla(131056));
});

Deno.test("el throttling de Meta se reintenta con la espera mínima que se le pide", () => {
  assertEquals(decidir(131056, 429, 1), { reintentar: true, esperaMs: 6000 });
  assertEquals(decidir(131048, 429, 1), { reintentar: true, esperaMs: 0 });
});

Deno.test("un error del servidor se reintenta y uno de parámetros no", () => {
  assertEquals(decidir(null, 500, 1).reintentar, true);
  assertEquals(decidir(null, 0, 1).reintentar, true);
  assertEquals(decidir(100, 400, 1).reintentar, false);
});

Deno.test("el `Retry-After` de Meta manda sobre cualquier otra espera", () => {
  assertEquals(decidir(131056, 429, 1, 12), { reintentar: true, esperaMs: 12000 });
});

Deno.test("el cuerpo de un texto lleva el destinatario y el texto", () => {
  const cuerpo = cuerpoTexto("573000000000", "hola");
  assertEquals(cuerpo["type"], "text");
  assertEquals(cuerpo["to"], "573000000000");
  assertEquals((cuerpo["text"] as { body: string }).body, "hola");
  assertEquals(cuerpo["messaging_product"], "whatsapp");
});

Deno.test("un BSUID va en `recipient` y un teléfono en `to`", () => {
  const bsuid = conDestinatario({ type: "text" }, "CO.2067729293934085");
  assertEquals(bsuid["recipient"], "CO.2067729293934085");
  assert(!("to" in bsuid));
  const telefono = conDestinatario({ type: "text" }, "573000000000");
  assertEquals(telefono["to"], "573000000000");
  assert(!("recipient" in telefono));
});

Deno.test("el cuerpo de una plantilla lleva nombre, idioma y parámetros", () => {
  const cuerpo = cuerpoPlantilla("573000000000", "recordatorio", "es", ["Juan"]);
  assertEquals(cuerpo["type"], "template");
  const plantilla = cuerpo["template"] as { name: string; language: { code: string }; components: unknown[] };
  assertEquals(plantilla.name, "recordatorio");
  assertEquals(plantilla.language.code, "es");
  assertEquals(plantilla.components.length, 1);
});

Deno.test("un texto largo se trocea por párrafos", () => {
  const trozos = trocear("hola\n\n".repeat(500), 100);
  assert(trozos.length > 1);
  assert(trozos.every((t) => t.length <= 100));
  // Ninguna palabra se pierde al trocear: siguen las 500.
  assertEquals(trozos.join("").split("hola").length - 1, 500);
});

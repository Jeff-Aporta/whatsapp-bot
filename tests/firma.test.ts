/**
 * LA FIRMA DEL WEBHOOK: `X-Hub-Signature-256` = HMAC-SHA256 del cuerpo CRUDO con el App Secret.
 *
 * Lo que se comprueba es lo OBSERVABLE desde fuera: una firma bien hecha se acepta y cualquier otra cosa se
 * rechaza. El secreto de estas pruebas es inventado: no es de ninguna app.
 *
 *   deno task test
 */
import { assert, assertEquals, assertFalse } from "@std/assert";
import { escaparUnicode, firmar, firmaValida } from "../src/firma.ts";

/** Un secreto inventado (nunca uno de verdad). */
const SECRETO = "secreto-de-prueba-que-no-existe";

/** Un webhook de ejemplo. */
const CUERPO = JSON.stringify({
  object: "whatsapp_business_account",
  entry: [{ id: "0", changes: [{ field: "messages", value: { messages: [{ from: "573000000000", text: { body: "hola" } }] } }] }],
});

Deno.test("una firma válida se acepta", async () => {
  const cabecera = await firmar(CUERPO, SECRETO);
  assert(cabecera.startsWith("sha256="));
  assert(await firmaValida(CUERPO, cabecera, SECRETO));
});

Deno.test("una firma hecha con otro secreto se rechaza", async () => {
  const cabecera = await firmar(CUERPO, "otro-secreto-inventado");
  assertFalse(await firmaValida(CUERPO, cabecera, SECRETO));
});

Deno.test("un cuerpo que se ha cambiado no se acepta con la firma vieja", async () => {
  const cabecera = await firmar(CUERPO, SECRETO);
  const cambiado = CUERPO.replace("hola", "adios");
  assertFalse(await firmaValida(cambiado, cabecera, SECRETO));
});

Deno.test("sin cabecera o sin secreto nunca se acepta", async () => {
  const cabecera = await firmar(CUERPO, SECRETO);
  assertFalse(await firmaValida(CUERPO, null, SECRETO));
  assertFalse(await firmaValida(CUERPO, "", SECRETO));
  assertFalse(await firmaValida(CUERPO, cabecera, ""));
});

Deno.test("una cabecera que no es `sha256=<hex>` se rechaza", async () => {
  assertFalse(await firmaValida(CUERPO, "sha1=abc", SECRETO));
  assertFalse(await firmaValida(CUERPO, "sha256=zzzz", SECRETO));
});

Deno.test("el cuerpo con acentos se acepta también escapado (como firma Meta)", async () => {
  const crudo = '{"texto":"á"}';
  const cabecera = await firmar(escaparUnicode(crudo), SECRETO);
  assert(await firmaValida(crudo, cabecera, SECRETO));
});

Deno.test("escaparUnicode deja el ASCII tal cual", () => {
  assertEquals(escaparUnicode("hola mundo"), "hola mundo");
  assertEquals(escaparUnicode("á"), "\\u00e1");
});

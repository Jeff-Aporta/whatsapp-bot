/**
 * `whatsapp-bot` — las utilidades de envío de WhatsApp (Cloud API de Meta) para Deno.
 *
 * ESTE ES EL PUNTO DE ENTRADA PÚBLICO del repo: lo que se consume por CDN (jsDelivr) o por `git+https` con el
 * SHA de 40 hex. Aquí NO vive el bot: vive la parte que habla con la Cloud API de Meta (mandar mensajes, subir y
 * descargar medios, marcar estados), la verificación de la firma de los webhooks, el registro de intentos y las
 * herramientas generales (entorno, logs, formatos, BSUID).
 *
 * El plugin del canal (las entidades `whatsapp_*`) NO está aquí: su casa canónica es el repo público
 * `Jeff-Aporta/muestralo-api-utils`. Este repo es la parte de utilerías.
 */

// El cliente de la Graph API de Meta: mandar textos, plantillas y medios, marcar estados, subir y descargar.
export {
  bytesDeContenido,
  conDestinatario,
  consultarNumeroMeta,
  crearDescargadorMedio,
  crearEnviador,
  crearSubidorMedio,
  cuerpoBotones,
  cuerpoContacto,
  cuerpoEnlace,
  cuerpoImagen,
  cuerpoLeido,
  cuerpoLista,
  cuerpoMedio,
  cuerpoPlantilla,
  cuerpoReaccion,
  cuerpoTexto,
  cuerpoUbicacion,
  decidir,
  ERRORES_PLANTILLA,
  esErrorDePlantilla,
  mimeDeContenido,
  trocear,
  variantes,
} from "./src/graph.ts";
export type { DescargadorMedio, SubidorMedio } from "./src/graph.ts";

// Los tipos del envío.
export type { Decision, Enviador, Envio } from "./src/tipos.ts";

// La firma del webhook (X-Hub-Signature-256): en tiempo constante y con la llave cacheada.
export { escaparUnicode, firmar, firmaValida } from "./src/firma.ts";

// El registro de intentos (qué se bloqueó y por qué).
export { crearRegistroIntentos } from "./src/intentos.ts";
export type { Intento, RegistroIntentos } from "./src/intentos.ts";

// El almacén local en JSON (lectura y escritura tolerantes a fallos).
export { escribirJson, leerJson } from "./src/json-archivo.ts";

// El parseo del entorno (fichero `CLAVE=valor`).
export { leerEntorno } from "./src/entorno.ts";

// Los logs de una línea en JSON.
export { log, logError } from "./src/log.ts";

// Los formatos compartidos.
export { pesos } from "./src/formato.ts";

// La política del canal (el texto que se le inyecta al modelo).
export { POLITICA_CANAL, RESPUESTA_DE_DERIVACION } from "./src/politica.ts";

// El BSUID (Business-Scoped User ID) de Meta y la normalización del webhook.
export { bsuidDe, destinatario, esBsuid, normalizarPayload } from "./src/bsuid.ts";

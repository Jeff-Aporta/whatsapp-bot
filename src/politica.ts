/**
 * POLÍTICA DE CANALES: **WhatsApp es asistencia a clientes; Telegram es soporte y mantenimiento.**
 *
 * Las apps de WhatsApp NUNCA programan, NUNCA modifican el sistema y NUNCA cambian la lógica de negocio.
 * Atienden a quien escribe: orientan, resuelven dudas y capturan el dato que falta.
 *
 * La regla vive en tres capas, para que no se salte por descuido:
 *   1. el prompt del bot (`POLITICA_CANAL`, en `src/bot-dsh.ts`);
 *   2. un guard determinista (`esSolicitudDeDesarrollo`) que corta la petición ANTES del modelo;
 *   3. la regla global de la sesión (`~/.dsh/AGENTS.md`).
 *
 * (Portado de `dsh-chat-assistant/apps/whatsapp/src/politica.ts`, el mismo guard que ya usaba el bot.)
 */

/** El texto que se le inyecta al modelo para que aplique la política. */
export const POLITICA_CANAL = [
  "## Politica del canal (WhatsApp)",
  "Este canal es de ASISTENCIA A CLIENTES: atiendes, orientas y resuelves dudas de quien escribe.",
  "Aqui NO se programa, NO se modifica codigo, NO se cambia la logica de negocio y NO se toca el sistema.",
  "",
  "Lo que SI debes rechazar: que te pidan hacer un CAMBIO sobre el sistema.",
  "- Modificar o escribir codigo, cambiar la logica de negocio, tocar la base de datos, hacer un despliegue,",
  "  corregir un fallo interno, agregar una funcion al bot o cambiarle las reglas al sistema.",
  "En esos casos no lo hagas y no lo prometas: di que eso lo hace el equipo tecnico por su canal de soporte",
  "y sigue atendiendo la duda del cliente.",
  "",
  "Lo que NO es un cambio sobre el sistema (atendelo normal):",
  "- Que un cliente mencione un codigo (de radicado, de pedido, de orden, de seguimiento).",
  "- Que pregunte por precios, fechas, estados, existencias o como va su tramite.",
  "- Que pida un documento, un resumen o que le repitas algo.",
].join("\n");

/** La respuesta exacta cuando por este canal se pide un cambio al sistema. */
export const RESPUESTA_DE_DERIVACION = "Eso no lo cambio yo desde este canal: por WhatsApp te ayudo con la consulta del negocio. " +
  "Los cambios al sistema se piden por Telegram, el canal de soporte: alla quedan agendados en la cola de agentes " +
  "y el aviso de que termino llega por Telegram.";

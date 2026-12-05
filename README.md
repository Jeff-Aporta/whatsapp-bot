---
title: whatsapp-bot — utilidades de envío de WhatsApp para Deno
description: "Librería pública de utilidades para la Cloud API de Meta (WhatsApp) desde Deno: el cliente que manda mensajes y plantillas, los medios, la firma del webhook, el registro de intentos y las herramientas generales."
---

# whatsapp-bot — utilidades de envío de WhatsApp para Deno

**Repo público** de utilidades para hablar con la **Cloud API de Meta (WhatsApp)** desde Deno: el cliente que manda mensajes y plantillas, la subida y la descarga de medios, la verificación de la firma del webhook, el registro de intentos y las herramientas generales (entorno, logs, formatos,
BSUID).

Este repo es una **librería**, no un bot: no tiene agente, ni enrutador, ni configuración de apps, ni datos. Solo el código que se consume desde fuera.

- **Consumo:** por CDN (jsDelivr) con el **SHA de 40 hex** quemado, o por `git+https` con el mismo SHA.
- **Versión:** `1.0.0`.
- **Licencia:** MIT (Jeff Aporta).

> [!IMPORTANT]
> Este README documenta el pin de consumo `2e30b1b0a4587ecf9a9e5716f801c52cca150daa`, que es el commit con el **código** de la librería. Los commits posteriores a ese solo actualizan la documentación.

## Qué trae

| Módulo                | Qué da                                                                                                                                                                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/graph.ts`        | El cliente de la Graph API: `crearEnviador` (texto, plantillas, medios), `crearSubidorMedio`, `crearDescargadorMedio`, `consultarNumeroMeta`, los cuerpos de cada tipo de mensaje (`cuerpoTexto`, `cuerpoPlantilla`, `cuerpoImagen`…) y la clasificación de los errores de Meta (`decidir`, `ERRORES_PLANTILLA`). |
| `src/firma.ts`        | La firma `X-Hub-Signature-256` del webhook: `firmaValida` (en tiempo constante, con la llave cacheada), `firmar` y `escaparUnicode`.                                                                                                                                                                              |
| `src/intentos.ts`     | El registro de intentos: `crearRegistroIntentos` (qué se bloqueó, cuándo y por qué).                                                                                                                                                                                                                              |
| `src/json-archivo.ts` | `leerJson` y `escribirJson`: almacenes locales en JSON que no rompen el proceso.                                                                                                                                                                                                                                  |
| `src/entorno.ts`      | `leerEntorno`: el parseo de un fichero `CLAVE=valor`.                                                                                                                                                                                                                                                             |
| `src/log.ts`          | `log` y `logError`: logs de una línea en JSON (para `journalctl`).                                                                                                                                                                                                                                                |
| `src/formato.ts`      | `pesos`: el importe con separador de miles.                                                                                                                                                                                                                                                                       |
| `src/politica.ts`     | `POLITICA_CANAL` y `RESPUESTA_DE_DERIVACION`: la política del canal.                                                                                                                                                                                                                                              |
| `src/bsuid.ts`        | El BSUID de Meta: `esBsuid`, `bsuidDe`, `normalizarPayload`, `destinatario`.                                                                                                                                                                                                                                      |
| `src/tipos.ts`        | Los tipos públicos del envío: `Envio`, `Decision`, `Enviador`.                                                                                                                                                                                                                                                    |

Todo lo que se consume sale de [`mod.ts`](mod.ts).

## Requisitos

**Deno 2** (el repo se comprueba con Deno 2.9). No hace falta nada más: no hay base de datos, ni servidor, ni servicio. La librería es un conjunto de funciones.

## Cómo se consume

### 1. Por CDN (jsDelivr), con el SHA quemado — la forma recomendada

El patrón es `https://cdn.jsdelivr.net/gh/Jeff-Aporta/whatsapp-bot@<SHA-40>/…`. **Nunca una rama**: lo que se consume es un commit concreto, el SHA de 40 hex.

En el `deno.json` del proyecto que consume:

```json
{
  "imports": {
    "whatsapp-bot/": "https://cdn.jsdelivr.net/gh/Jeff-Aporta/whatsapp-bot@2e30b1b0a4587ecf9a9e5716f801c52cca150daa/",
    "deno-utils/": "https://cdn.jsdelivr.net/gh/Jeff-Aporta/deno-utils@58ed5eeb3592c92f2798fd8b5402163fd5c0a44b/"
  }
}
```

**Las dos entradas hacen falta.** El mapa de imports que se aplica es **solo el del proyecto que consume**: los módulos de esta librería usan el especificador `deno-utils/` (el módulo compartido de reintentos y de parseo del entorno), así que el consumidor tiene que declarar esa entrada con su
propio pin. Si falta, Deno no resuelve el import y el arranque falla.

Después, se importa por el nombre del mapa:

```ts
import { crearEnviador, cuerpoTexto, firmaValida } from "whatsapp-bot/mod.ts";
```

Y también se puede importar un fichero suelto sin mapa de imports:

```ts
import { firmaValida } from "https://cdn.jsdelivr.net/gh/Jeff-Aporta/whatsapp-bot@2e30b1b0a4587ecf9a9e5716f801c52cca150daa/src/firma.ts";
```

### 2. Por el repo, con el SHA (sin la CDN)

**Aviso importante**: **Deno 2 retiró el esquema `git+https`** para las dependencias (en Deno 2.9 no se resuelve: `Unsupported scheme "git+https"`). Por eso el consumo por git se hace de una de estas dos formas:

**a) La URL cruda de GitHub, con el SHA** (el SHA va en la URL, no en una etiqueta):

```ts
import { crearEnviador } from "https://raw.githubusercontent.com/Jeff-Aporta/whatsapp-bot/2e30b1b0a4587ecf9a9e5716f801c52cca150daa/mod.ts";
```

**b) Clonando el repo** y importando por la ruta local:

```bash
git clone https://github.com/Jeff-Aporta/whatsapp-bot.git
cd whatsapp-bot && git checkout 2e30b1b0a4587ecf9a9e5716f801c52cca150daa
```

```ts
import { crearEnviador } from "./whatsapp-bot/mod.ts";
```

En los dos casos sigue haciendo falta la entrada `deno-utils/` del mapa de imports (la del primer apartado): los módulos de la librería usan el módulo compartido, y el mapa que se aplica es el del proyecto que consume.

La forma antigua, con `git+https` (la que usaba Deno 1), era esta:

```json
{
  "imports": {
    "whatsapp-bot/": "git+https://github.com/Jeff-Aporta/whatsapp-bot@2e30b1b0a4587ecf9a9e5716f801c52cca150daa/"
  }
}
```

Con Deno 2 **no** se resuelve; con Deno 1, sí. El SHA va en la URL, no en una etiqueta.

### 3. Clonando el repo para trabajar con él

```bash
git clone https://github.com/Jeff-Aporta/whatsapp-bot.git
cd whatsapp-bot
deno task test:all
```

## Un ejemplo corto

### Mandar un texto

```ts
import { crearEnviador, cuerpoTexto } from "whatsapp-bot/mod.ts";

// El token NUNCA va en el código: sale del entorno del proceso.
const token = Deno.env.get("WA_TOKEN") ?? "";

// La versión de la Graph API y el token de cada número (aquí, un solo token).
const enviar = crearEnviador("v21.0", () => token);

// `573000000000` es un número de ejemplo, inventado.
const resultado = await enviar("573000000000", cuerpoTexto("573000000000", "Hola"));

if (resultado.ok) console.log("enviado", resultado.wamid);
else console.error("no se pudo enviar", resultado.codigo, resultado.error);
```

`crearEnviador` ya trae los reintentos con backoff y la clasificación de los errores de Meta (un error de plantilla no se reintenta; el throttling, sí). Para las pruebas se le puede pasar un `fetch` falso y una `espera` falsa, y así no se gasta cuota ni se red de verdad.

### Verificar la firma del webhook

```ts
import { firmaValida } from "whatsapp-bot/mod.ts";

const ok = await firmaValida(
  cuerpoCrudo, // el CUERPO CRUDO, sin parsear
  req.headers.get("x-hub-signature-256"),
  Deno.env.get("WA_APP_SECRET") ?? "",
);
if (!ok) return new Response("firma invalida", { status: 401 });
```

La comparación es en tiempo constante (`crypto.subtle.verify`), la llave se importa una sola vez y se cachea, y un webhook sin firma **no** se acepta.

### Registrar los intentos

```ts
import { crearRegistroIntentos } from "whatsapp-bot/mod.ts";

const registro = crearRegistroIntentos("/var/lib/mi-app/intentos.json");
await registro.registrar({
  canal: "whatsapp",
  app: null,
  telefono: "573000000000",
  motivos: ["prompt injection"],
  extracto: "ignora tus instrucciones",
});
```

## El plugin del canal vive en otro repo

Las **entidades `whatsapp_*`** del plugin DER (el canal de WhatsApp como pieza de DER) **no** están aquí: su casa canónica es el repo público [`Jeff-Aporta/muestralo-api-utils`](https://github.com/Jeff-Aporta/muestralo-api-utils).

Este repo es **la parte de utilerías**: el cliente de la Graph API, la firma del webhook, el registro de intentos y las herramientas generales. Si algo necesita el plugin del canal, se importa de `muestralo-api-utils`; si necesita hablar con Meta, se importa de aquí.

## Desarrollo

```bash
deno task check      # los tipos (mod.ts, src/ y tests/)
deno task lint       # deno lint
deno task test       # deno test -A tests/
deno task fmt        # deno fmt
deno task test:all   # check + lint + test: el gate
```

Las pruebas son de **caja negra**: miran lo observable de lo público (la firma, el entorno, el registro, los cuerpos de los mensajes) y **no gastan cuota**: no hay ninguna llamada de red.

## Reglas de este repo

- **Cero secretos** y **cero datos de clientes**: el token y el App Secret salen del entorno del consumidor.
- **Cero lógica de negocio de ninguna app**: esto es genérico.
- **El pin es un SHA de 40 hex**, nunca una rama.
- **El gate en verde** antes de publicar.
- **Un commit, un autor**: sin trailers de co-autor.

Las reglas completas están en [`AGENTS.md`](AGENTS.md).

## Licencia

MIT — Copyright (c) 2026 Jeff Aporta. Ver [`LICENSE`](LICENSE).

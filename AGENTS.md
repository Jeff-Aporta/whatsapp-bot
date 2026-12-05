# AGENTS.md — reglas para los agentes que trabajan en `whatsapp-bot`

> **Lea este archivo ANTES de tocar nada.** Este repo es **PÚBLICO**: lo que se sube a GitHub lo lee cualquiera.

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Documentación

- [README](README.md) — Librería pública de utilidades para la Cloud API de Meta (WhatsApp) desde Deno: el cliente que manda mensajes y plantillas, los medios, la firma del webhook, el registro de intentos y las herramientas generales.

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

## 1. Qué es este repo

|             |                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Qué         | La librería de **utilidades de envío de WhatsApp** (Cloud API de Meta) para Deno.                                                                |
| Para quién  | Cualquier proyecto que mande mensajes por WhatsApp y quiera el cliente, la firma del webhook y el registro de intentos **sin depender del bot**. |
| Dónde       | `/root/work/transversales/whatsapp-bot-publico` (VPS) y en GitHub: [`Jeff-Aporta/whatsapp-bot`](https://github.com/Jeff-Aporta/whatsapp-bot).    |
| Visibilidad | **Pública**.                                                                                                                                     |
| Consumo     | Por CDN (jsDelivr) con el **SHA de 40 hex** quemado, o por `git+https` con el mismo SHA.                                                         |

**Lo que NO es este repo**: el bot. El bot (el agente, las apps, el enrutador, la configuración) vive en su propio repo, aparte. Aquí solo está la parte que habla con Meta.

**El plugin del canal** (las entidades `whatsapp_*`) NO está aquí: su casa canónica es el repo público [`Jeff-Aporta/muestralo-api-utils`](https://github.com/Jeff-Aporta/muestralo-api-utils). Aquí van las **utilerías**.

**Estado del estándar `agents/`**: este repo es una **librería de código puro**: no tiene `specs/`, `skills/`, `runbooks/` ni `scripts/` de agentes, así que **no hay nada que mover** a `agents/` (y no se crea una carpeta vacía). Su único artefacto de agentes es este `AGENTS.md`, que hace de **índice maestro** de todos los `.md` del repo (cero huérfanos). Se aplica con la herramienta del estándar: `node /root/.dsh/repos/dsh-agentes/herramientas/migrar-agents.mjs <ruta-del-repo> --aplicar` y `--verificar-indice`.

## 2. Reglas duras (no negociables)

1. **Cero secretos.** Ni tokens de la Graph API, ni App Secrets, ni llaves de pago, ni llaves de webhook, ni claves privadas. Nunca en el código, ni en un `.md`, ni en un log, ni en una prueba. Los secretos viajan en el entorno o en un fichero de secretos **fuera del repo**. (Los prefijos que se
   buscan en la auditoría van con corchetes, para que el propio repo no los contenga.)
2. **Cero datos de clientes.** Ni números de teléfono reales, ni nombres, ni conversaciones, ni identificadores de negocio. En las pruebas, los datos son inventados y se marcan como tales.
3. **Cero lógica de negocio de ninguna app.** Aquí no aparece el nombre de ninguna app concreta (ni como ejemplo sin marcar). Lo que es de una app vive en la API privada de esa app.
4. **El pin es un SHA de 40 hex, nunca una rama.** Lo que se consume por CDN va con `https://cdn.jsdelivr.net/gh/Jeff-Aporta/<repo>@<SHA-40>/`. Al cambiar una dependencia se cambia el SHA y se vuelve a pasar el gate.
5. **El gate queda en verde.** `deno task test:all` (check + lint + test) antes de dar algo por terminado. Si una prueba se rompe por un cambio de estructura, se **borra** y se siembra la mínima del encargo; si es un fallo real, se arregla el código, **no** la prueba.
6. **Un commit, un autor.** Nunca un trailer `Co-Authored-By:` ni nada que nombre a otro agente o persona como co-autor. El mensaje lo firma solo el autor.
7. **Nada se borra.** Un repo que caduca se **aparta** (se renombra a `zz-vacio-<nombre>` y queda privado). Nunca `gh repo delete`.
8. **No se toca `/opt` ni los servicios en producción.** Este repo es una librería: no se despliega ni se toca ningún servicio.
9. **El log dice QUÉ falta, nunca su valor.**

## 3. Mapa del repo

| Fichero                                      | Qué es                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [`mod.ts`](mod.ts)                           | El **punto de entrada público**: lo que se consume por CDN o por `git+https`.                     |
| [`src/graph.ts`](src/graph.ts)               | El cliente de la Graph API de Meta: textos, plantillas, medios, estados, subir y descargar.       |
| [`src/firma.ts`](src/firma.ts)               | La verificación de la firma `X-Hub-Signature-256` del webhook (tiempo constante, llave cacheada). |
| [`src/intentos.ts`](src/intentos.ts)         | El registro de intentos (qué se bloqueó y por qué) sobre un fichero JSON.                         |
| [`src/json-archivo.ts`](src/json-archivo.ts) | Lectura y escritura de un JSON pequeño (tolerante a fallos).                                      |
| [`src/entorno.ts`](src/entorno.ts)           | El parseo del entorno (fichero `CLAVE=valor`).                                                    |
| [`src/formato.ts`](src/formato.ts)           | Los formatos compartidos.                                                                         |
| [`src/log.ts`](src/log.ts)                   | Los logs de una línea en JSON.                                                                    |
| [`src/politica.ts`](src/politica.ts)         | La política del canal (el texto que se le inyecta al modelo).                                     |
| [`src/bsuid.ts`](src/bsuid.ts)               | El BSUID de Meta y la normalización del webhook.                                                  |
| [`src/tipos.ts`](src/tipos.ts)               | Los tipos públicos del envío (`Envio`, `Decision`, `Enviador`).                                   |
| [`tests/`](tests)                            | Las pruebas mínimas (caja negra de lo observable).                                                |

## 4. Los documentos del repo

- [`README.md`](README.md) — Qué es este repo y **cómo se consume** (por CDN y por `git+https`), con ejemplos.
- [`AGENTS.md`](AGENTS.md) — Este archivo: las reglas y el índice.

## 5. El gate

```bash
deno task check      # los tipos (mod.ts, src/ y tests/)
deno task lint       # deno lint
deno task test       # deno test -A tests/
deno task test:all   # los tres, en orden
```

Los comandos pesados (el gate) se lanzan por la cola del equipo:

```bash
/root/.dsh/repos/dsh-agentes/herramientas/turno-pesado deno task test:all
```

En este VPS la cola se espera: **no se mata ni se esquiva**.

## 6. Antes de publicar

```bash
grep -rIn -E "sk_liv[e]_|[w]hsec_|[p]rv_|[B]EGIN PRIVATE KEY|[E]AAG|EAA[A-Za-z0-9]{30,}" .
```

Los corchetes están para que **este propio repo** no contenga los patrones (busca lo mismo, pero escrito con una clase de caracteres). Tiene que salir **vacío**. Si algo sale, se quita. Después: commit sin trailers de co-autor y push.

## 7. Informe de cierre

Al terminar un encargo, el informe lleva: los **ficheros tocados** (rutas exactas), el **SHA** del commit publicado, la **URL** del repo, cómo se consume (el trozo del import map), el resultado del **gate** y de la **auditoría de secretos**, y lo que queda **pendiente**.

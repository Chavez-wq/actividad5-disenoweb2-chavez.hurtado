# Actividad 5 — Diseño Web II: Integración de IA local con Ollama en un proyecto Vue

Chat desarrollado con **Vue 3 + Vite** que consume un modelo de lenguaje **local** mediante la API nativa de **Ollama**. No usa servicios en la nube.

- **Autora:** Rosario Chavez Hurtado
- **Materia:** Diseño Web II
- **Entrega:** 17/12/2026

---

## 1. Proyecto base elegido

Se tomó como referencia la **Opción B** de la consigna: *Chat UI para Ollama* (`KarryLi/Ollama-chat-ui-vue`). Siguiendo la nota de la actividad (construir un chat similar desde un template de Vue cuando el repositorio no se usa directamente), el proyecto se creó **desde cero** con el template de **Vue 3 + Vite**, sin TypeScript, Pinia ni Tailwind, y fue aprobado por el docente.

Herramientas usadas en el desarrollo: el código base se generó con apoyo de **OpenCode** (asistente de IA para programar) y luego se probó, revisó y ajustó en el equipo propio.

## 2. Modelo de Ollama utilizado

- **Modelo:** `qwen2.5-coder:1.5b` (1.5 mil millones de parámetros, cuantización Q4_K_M, ~1 GB).
- **Descarga:**

```bash
ollama pull qwen2.5-coder:1.5b
```

## 3. Instrucciones de ejecución

**Requisitos:** Node.js, npm y Ollama instalados.

1. Iniciar Ollama (si no corre ya como servicio) y comprobar que responde en `http://localhost:11434`:

```bash
ollama serve
curl http://localhost:11434/api/tags
```

2. Instalar dependencias y levantar el proyecto:

```bash
npm install
npm run dev -- --host --port 8080
```

3. Abrir `http://localhost:8080` en el navegador. Con `--host`, otros equipos de la misma red pueden entrar con la IP de la máquina (por ejemplo `http://IP_DEL_EQUIPO:8080`).

**Compilar para producción:**

```bash
npm run build
```

Genera la carpeta `dist/`, que puede servirse con nginx (ver sección de despliegue).

## 4. Descripción de la integración

- **Componente:** `src/App.vue` contiene el chat completo (lista de chats, mensajes, cuadro de texto y selector de modelo).
- **Llamadas a la API:** se usa `fetch` contra los endpoints nativos de Ollama:
  - `GET /api/tags` para cargar la lista de modelos instalados.
  - `POST /api/chat` con `stream: true` para enviar la conversación y mostrar la respuesta **mientras llega**.
- **Proxy:** el navegador no llama directo a `localhost:11434`. Las peticiones van a la ruta `/ollama`, y Vite (en desarrollo) o nginx (en producción) las reenvían a Ollama. Así el chat funciona también desde otros equipos de la red, sin problemas de CORS.
- **Contexto de la conversación:** en cada petición se envían los mensajes anteriores del chat actual, de modo que el modelo recuerda lo conversado.
- **Estados manejados:**
  - *Cargando modelos:* el selector muestra "Cargando...".
  - *Esperando respuesta:* indicador "Pensando..." mientras el modelo genera la respuesta.
  - *Error:* mensaje visible si no se puede conectar con Ollama (por ejemplo, si el servicio está apagado).
  - *Sin mensajes:* mensaje de invitación a escribir cuando el chat está vacío.

## 5. Modificaciones visuales y de experiencia de usuario

- **Interfaz de chat** con barra lateral, encabezado y burbujas de mensajes, con estilos propios (variables CSS, sin librerías externas).
- **Historial guardado** en `localStorage`: los chats se conservan al recargar la página.
- **Varios chats:** botón "Nuevo chat", lista de conversaciones y botón para eliminar cada una. El título se toma de las primeras palabras del primer mensaje.
- **Temas generales** (aspecto de toda la interfaz): **Claro, Oscuro, Azul y Verde**. El tema elegido se guarda en el navegador.
- **Color por chat:** cada conversación puede tener su propio color de acento (burbujas y encabezado), a elegir entre **6 colores: Azul, Violeta, Verde, Naranja, Rosa y Cian**. El color se guarda dentro del chat y no afecta a los demás.
- **Botón "Limpiar conversación"** con confirmación, que borra solo los mensajes del chat actual.
- **Indicador de respuesta** en streaming ("Pensando...").

## 6. Uso responsable de la IA

- **Transparencia:** la interfaz muestra el modelo en uso (`qwen2.5-coder:1.5b`) y un panel "Acerca de este asistente" con sus características.
- **Verificación de respuestas:** un aviso bajo el cuadro de mensaje recuerda que las respuestas pueden contener errores y deben verificarse antes de usarse.
- **Privacidad:** el modelo se ejecuta 100% en el equipo local con Ollama; los mensajes no se envían a servicios en la nube. El historial se guarda únicamente en el navegador de cada persona.
- **Limitaciones:** es un modelo pequeño (1.5B), orientado a código; puede equivocarse o inventar datos y no sustituye fuentes confiables.

## 7. Dificultades encontradas y cómo se resolvieron

- **Puerto 8080 ocupado:** otro proceso de Vite (levantado por OpenCode) usaba el puerto. Se identificó con `ss -tlnp | grep 8080` y se cerró con `kill` antes de levantar el servidor propio.
- **El chat no se conectaba a Ollama desde otro equipo:** el código llamaba a `localhost:11434`, que en otro equipo es su propia máquina. Se resolvió con un **proxy** (`/ollama`) en Vite y en nginx.
- **Rechazo de Ollama por el origen de la petición (CORS):** se ajustó el encabezado `Origin` en el proxy.
- **Tiempo de espera desde Windows (`ERR_CONNECTION_TIMED_OUT`):** el servidor respondía correctamente en el propio equipo; el problema era que los equipos estaban en redes distintas. Se verificó con `curl` y `Test-NetConnection`, y quedó resuelto al conectarse a la misma red.
- **Despliegue

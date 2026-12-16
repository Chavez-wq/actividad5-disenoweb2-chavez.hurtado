<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'

// Ruta del proxy de Vite hacia Ollama y claves de localStorage.
const URL_OLLAMA = '/ollama'
const CLAVE_CHATS = 'chats-ollama'
const CLAVE_TEMA = 'tema-chat-ollama'

// Temas generales: cada uno define los valores de las variables CSS.
const TEMAS = {
  claro: {
    nombre: 'Claro',
    colores: {
      '--fondo': '#f1f5f9',
      '--fondo-a': '#dbeafe',
      '--fondo-b': '#ede9fe',
      '--panel': '#ffffff',
      '--panel-borde': '#e2e8f0',
      '--texto': '#0f172a',
      '--muted': '#64748b',
      '--barra': '#0f172a',
      '--barra-texto': '#e2e8f0',
      '--barra-muted': '#94a3b8',
      '--barra-hover': '#1e293b',
      '--barra-activo': '#334155',
      '--boton': '#2563eb',
      '--boton-hover': '#1d4ed8',
      '--boton-texto': '#ffffff',
      '--entrada-fondo': '#f8fafc',
      '--entrada-borde': '#cbd5e1',
      '--burbuja-asistente': '#ffffff',
      '--burbuja-asistente-texto': '#1e293b',
      '--burbuja-asistente-borde': '#e2e8f0',
      '--sombra': 'rgba(15, 23, 42, 0.14)',
      '--error-fondo': '#fef2f2',
      '--error-texto': '#b91c1c',
      '--error-borde': '#fecaca',
    },
  },
  oscuro: {
    nombre: 'Oscuro',
    colores: {
      '--fondo': '#0b1220',
      '--fondo-a': '#1e293b',
      '--fondo-b': '#312e81',
      '--panel': '#111827',
      '--panel-borde': '#334155',
      '--texto': '#e5e7eb',
      '--muted': '#94a3b8',
      '--barra': '#020617',
      '--barra-texto': '#e2e8f0',
      '--barra-muted': '#94a3b8',
      '--barra-hover': '#1e293b',
      '--barra-activo': '#334155',
      '--boton': '#3b82f6',
      '--boton-hover': '#2563eb',
      '--boton-texto': '#ffffff',
      '--entrada-fondo': '#0f172a',
      '--entrada-borde': '#475569',
      '--burbuja-asistente': '#1e293b',
      '--burbuja-asistente-texto': '#e5e7eb',
      '--burbuja-asistente-borde': '#334155',
      '--sombra': 'rgba(0, 0, 0, 0.35)',
      '--error-fondo': '#3f1d1d',
      '--error-texto': '#fca5a5',
      '--error-borde': '#7f1d1d',
    },
  },
  azul: {
    nombre: 'Azul',
    colores: {
      '--fondo': '#dbeafe',
      '--fondo-a': '#bfdbfe',
      '--fondo-b': '#c7d2fe',
      '--panel': '#f8fbff',
      '--panel-borde': '#bfdbfe',
      '--texto': '#0f172a',
      '--muted': '#475569',
      '--barra': '#172554',
      '--barra-texto': '#dbeafe',
      '--barra-muted': '#93c5fd',
      '--barra-hover': '#1e3a8a',
      '--barra-activo': '#1d4ed8',
      '--boton': '#2563eb',
      '--boton-hover': '#1d4ed8',
      '--boton-texto': '#ffffff',
      '--entrada-fondo': '#eff6ff',
      '--entrada-borde': '#93c5fd',
      '--burbuja-asistente': '#ffffff',
      '--burbuja-asistente-texto': '#1e293b',
      '--burbuja-asistente-borde': '#bfdbfe',
      '--sombra': 'rgba(30, 64, 175, 0.18)',
      '--error-fondo': '#fef2f2',
      '--error-texto': '#b91c1c',
      '--error-borde': '#fecaca',
    },
  },
  verde: {
    nombre: 'Verde',
    colores: {
      '--fondo': '#dcfce7',
      '--fondo-a': '#bbf7d0',
      '--fondo-b': '#d9f99d',
      '--panel': '#f7fff9',
      '--panel-borde': '#bbf7d0',
      '--texto': '#052e16',
      '--muted': '#4b5563',
      '--barra': '#052e16',
      '--barra-texto': '#dcfce7',
      '--barra-muted': '#86efac',
      '--barra-hover': '#14532d',
      '--barra-activo': '#166534',
      '--boton': '#16a34a',
      '--boton-hover': '#15803d',
      '--boton-texto': '#ffffff',
      '--entrada-fondo': '#f0fdf4',
      '--entrada-borde': '#86efac',
      '--burbuja-asistente': '#ffffff',
      '--burbuja-asistente-texto': '#1f2937',
      '--burbuja-asistente-borde': '#bbf7d0',
      '--sombra': 'rgba(20, 83, 45, 0.16)',
      '--error-fondo': '#fef2f2',
      '--error-texto': '#b91c1c',
      '--error-borde': '#fecaca',
    },
  },
}

// Colores que puede tener cada chat (burbuja del usuario y encabezado).
const COLORES_CHAT = [
  { id: 'azul', nombre: 'Azul', valor: '#2563eb', suave: '#4f46e5' },
  { id: 'violeta', nombre: 'Violeta', valor: '#7c3aed', suave: '#a855f7' },
  { id: 'verde', nombre: 'Verde', valor: '#16a34a', suave: '#22c55e' },
  { id: 'naranja', nombre: 'Naranja', valor: '#ea580c', suave: '#f97316' },
  { id: 'rosa', nombre: 'Rosa', valor: '#db2777', suave: '#ec4899' },
  { id: 'cian', nombre: 'Cian', valor: '#0891b2', suave: '#06b6d4' },
]
const COLOR_POR_DEFECTO = 'azul'

// --- Estado de la aplicación ---
const modelos = ref([]) // Modelos instalados en Ollama
const modelo = ref('') // Modelo seleccionado
const cargandoModelos = ref(true) // true mientras se cargan los modelos

const chats = ref([]) // Lista de chats: [{ id, titulo, mensajes, color }]
const chatActivoId = ref('') // id del chat que se está viendo
const chatActivo = computed(() =>
  chats.value.find((chat) => chat.id === chatActivoId.value),
)
const mensajes = computed(() => chatActivo.value?.mensajes || [])

// Color de acento del chat activo (si no tiene, usa el azul por defecto).
const colorActivo = computed(() => {
  const id = chatActivo.value?.color || COLOR_POR_DEFECTO
  return COLORES_CHAT.find((color) => color.id === id) || COLORES_CHAT[0]
})

const tema = ref('claro') // Tema general elegido

const texto = ref('') // Contenido del cuadro de texto
const enviando = ref(false) // true mientras llega la respuesta
const error = ref('') // Último error, para mostrarlo al usuario
const mostrarAcerca = ref(false) // Muestra u oculta el panel "Acerca de"
const listaMensajes = ref(null) // Referencia al contenedor de mensajes
const cajaTexto = ref(null) // Referencia al textarea

// Información del modelo seleccionado (nombre, tamaño, etc.).
const modeloSeleccionado = computed(() =>
  modelos.value.find((m) => m.name === modelo.value),
)

// Convierte bytes a un texto legible.
function formatearTamano(bytes) {
  if (!bytes && bytes !== 0) return 'tamaño no disponible'
  const gb = bytes / (1024 * 1024 * 1024)
  if (gb >= 1) return `${gb.toFixed(1)} GB`
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(0)} MB`
}

// Aplica un tema cambiando solo las variables CSS de :root.
function aplicarTema(nombre) {
  const elegido = TEMAS[nombre] || TEMAS.claro
  const raiz = document.documentElement
  for (const [variable, valor] of Object.entries(elegido.colores)) {
    raiz.style.setProperty(variable, valor)
  }
}

// Cambia el tema y lo guarda en localStorage.
function cambiarTema(nombre) {
  tema.value = TEMAS[nombre] ? nombre : 'claro'
  aplicarTema(tema.value)
  try {
    localStorage.setItem(CLAVE_TEMA, tema.value)
  } catch {
    // Si localStorage no está disponible, el tema solo dura esta sesión.
  }
}

// Carga el tema guardado al iniciar.
function cargarTema() {
  let guardado = 'claro'
  try {
    guardado = localStorage.getItem(CLAVE_TEMA) || 'claro'
  } catch {
    guardado = 'claro'
  }
  cambiarTema(guardado)
}

// Baja el scroll hasta el último mensaje.
async function bajar() {
  await nextTick()
  if (listaMensajes.value) {
    listaMensajes.value.scrollTop = listaMensajes.value.scrollHeight
  }
}

// --- Chats guardados en localStorage ---

// Guarda todos los chats y cuál está abierto.
function guardarChats() {
  try {
    localStorage.setItem(
      CLAVE_CHATS,
      JSON.stringify({ chats: chats.value, activoId: chatActivoId.value }),
    )
  } catch {
    // Si localStorage no está disponible, la app sigue funcionando en memoria.
  }
}

// Crea un chat vacío y lo abre.
function crearChat() {
  const chat = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    titulo: 'Nuevo chat',
    mensajes: [],
    color: COLOR_POR_DEFECTO, // Color propio del chat
  }

  chats.value.unshift(chat)
  chatActivoId.value = chat.id
  texto.value = ''
  error.value = ''
  return chat
}

// Recupera los chats al iniciar la página.
function cargarChats() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_CHATS))
    if (Array.isArray(datos?.chats)) {
      // Si un chat antiguo no tiene color, le ponemos el azul por defecto.
      chats.value = datos.chats.map((chat) => ({
        ...chat,
        color: chat.color || COLOR_POR_DEFECTO,
        mensajes: Array.isArray(chat.mensajes) ? chat.mensajes : [],
        titulo: chat.titulo || 'Nuevo chat',
      }))
      chatActivoId.value = datos.activoId || ''
    }
  } catch {
    // Si lo guardado no es válido, empezamos sin chats.
  }

  // Abre el chat guardado o, si no existe, el primero de la lista.
  if (!chats.value.some((chat) => chat.id === chatActivoId.value)) {
    chatActivoId.value = chats.value[0]?.id || ''
  }

  // Siempre debe haber un chat abierto.
  if (!chats.value.length) crearChat()
  guardarChats()
}

// Botón "Nuevo chat".
async function nuevoChat() {
  // Si el chat actual está vacío, lo reutilizamos para no crear chats duplicados.
  if (chatActivo.value?.mensajes.length === 0) {
    cajaTexto.value?.focus()
    return
  }

  crearChat()
  guardarChats()
  await bajar()
  cajaTexto.value?.focus()
}

// Abre un chat de la barra lateral.
async function abrirChat(id) {
  if (id === chatActivoId.value) return

  chatActivoId.value = id
  texto.value = ''
  error.value = ''
  guardarChats()
  await bajar()
  cajaTexto.value?.focus()
}

// Elimina un chat y abre otro si era el activo.
async function eliminarChat(id) {
  chats.value = chats.value.filter((chat) => chat.id !== id)

  if (!chats.value.length) {
    // Si no queda ninguno, creamos uno nuevo automáticamente.
    crearChat()
  } else if (!chats.value.some((chat) => chat.id === chatActivoId.value)) {
    chatActivoId.value = chats.value[0].id
    texto.value = ''
    error.value = ''
  }

  guardarChats()
  await bajar()
  cajaTexto.value?.focus()
}

// Borra los mensajes del chat actual, pero no elimina el chat ni los demás.
async function limpiarConversacion() {
  const chat = chatActivo.value
  if (!chat) return

  const confirmado = window.confirm(
    '¿Borrar los mensajes de esta conversación? Los demás chats no se eliminarán.',
  )
  if (!confirmado) return

  chat.mensajes = []
  error.value = ''
  mostrarAcerca.value = false
  guardarChats()
  await bajar()
  cajaTexto.value?.focus()
}

// Cambia el color del chat activo y lo guarda.
function cambiarColorChat(colorId) {
  if (!chatActivo.value) return
  chatActivo.value.color = colorId
  guardarChats()
}

// Título automático: las primeras 6 palabras del primer mensaje.
function tituloDesde(texto) {
  const palabras = texto.trim().split(/\s+/)
  const titulo = palabras.slice(0, 6).join(' ')
  return palabras.length > 6 ? `${titulo}…` : titulo
}

// Carga el tema y los chats antes de mostrar la interfaz.
cargarTema()
cargarChats()

// Carga los modelos instalados en Ollama (GET /ollama/api/tags).
async function cargarModelos() {
  cargandoModelos.value = true
  error.value = ''
  try {
    const respuesta = await fetch(`${URL_OLLAMA}/api/tags`)
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`)

    const datos = await respuesta.json()
    modelos.value = datos.models || []

    // Selecciona el primer modelo si hay alguno.
    modelo.value = modelos.value[0]?.name || ''

    if (modelos.value.length === 0) {
      error.value = 'Ollama no tiene modelos instalados. Descarga uno con: ollama pull qwen2.5-coder:1.5b'
    }
  } catch (e) {
    error.value = `No se pudo conectar con Ollama. Comprueba que esté iniciado y que el proxy de Vite funcione. (${e.message})`
  } finally {
    cargandoModelos.value = false
  }
}

// Al montar el componente, pide la lista de modelos.
onMounted(cargarModelos)

// Procesa una línea JSON del stream y añade su texto al mensaje del asistente.
function procesarLinea(linea, mensajeAsistente) {
  if (!linea.trim()) return

  const dato = JSON.parse(linea)
  if (dato.error) throw new Error(dato.error)

  mensajeAsistente.contenido += dato.message?.content || ''
}

// Envía el historial del chat actual a /ollama/api/chat y pinta la respuesta mientras llega.
async function enviar() {
  const contenido = texto.value.trim()
  const chat = chatActivo.value
  if (!contenido || enviando.value || !chat) return

  if (!modelo.value) {
    error.value = 'Selecciona un modelo antes de enviar.'
    return
  }

  // Si es el primer mensaje, sus primeras palabras pasan a ser el título.
  if (chat.mensajes.length === 0) {
    chat.titulo = tituloDesde(contenido)
  }

  // Guarda el mensaje del usuario antes de empezar a recibir la respuesta.
  chat.mensajes.push({ rol: 'user', contenido })
  guardarChats()

  // Burbuja vacía donde irá apareciendo la respuesta.
  chat.mensajes.push({ rol: 'assistant', contenido: '' })
  const mensajeAsistente = chat.mensajes[chat.mensajes.length - 1]

  texto.value = ''
  error.value = ''
  enviando.value = true
  await bajar()

  try {
    const respuesta = await fetch(`${URL_OLLAMA}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelo.value,
        // Se envía todo el historial del chat actual (sin la burbuja vacía).
        messages: chat.mensajes
          .filter((m) => m.contenido !== '')
          .map((m) => ({ role: m.rol, content: m.contenido })),
        stream: true,
      }),
    })

    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}: ${await respuesta.text()}`)
    }
    if (!respuesta.body) {
      throw new Error('El navegador no soporta respuestas en streaming.')
    }

    // Lee el cuerpo de la respuesta trozo a trozo.
    const lector = respuesta.body.getReader()
    const decodificador = new TextDecoder()
    let resto = '' // Guarda una línea incompleta hasta recibir el siguiente trozo.

    while (true) {
      const { value, done } = await lector.read()
      if (done) break

      resto += decodificador.decode(value, { stream: true })

      // Ollama envía un objeto JSON por línea (NDJSON).
      const lineas = resto.split('\n')
      resto = lineas.pop() || ''

      for (const linea of lineas) {
        procesarLinea(linea, mensajeAsistente)
        // Solo movemos el scroll si el usuario sigue viendo este chat.
        if (chatActivoId.value === chat.id) await bajar()
      }
    }

    // Procesa lo que quede pendiente al cerrarse el stream.
    resto += decodificador.decode()
    for (const linea of resto.split('\n')) {
      procesarLinea(linea, mensajeAsistente)
    }
    if (chatActivoId.value === chat.id) await bajar()
  } catch (e) {
    if (chatActivoId.value === chat.id) {
      error.value = `Error al hablar con Ollama: ${e.message}`
    }

    // Si no llegó nada de la respuesta, quita la burbuja vacía.
    if (!mensajeAsistente.contenido) {
      const indice = chat.mensajes.indexOf(mensajeAsistente)
      if (indice !== -1) chat.mensajes.splice(indice, 1)
    }
  } finally {
    enviando.value = false
    guardarChats()

    // Al terminar, devolvemos el foco solo si el chat sigue abierto.
    if (chatActivoId.value === chat.id) {
      await bajar()
      cajaTexto.value?.focus()
    }
  }
}

// Enter envía el mensaje; Shift+Enter inserta un salto de línea.
function alPulsarEnter(evento) {
  if (evento.shiftKey) return
  evento.preventDefault()
  enviar()
}
</script>

<template>
  <div class="pagina">
    <div class="contenedor">
      <!-- Barra lateral con todos los chats guardados -->
      <aside class="barra" aria-label="Lista de chats">
        <button type="button" class="nuevo-chat" @click="nuevoChat">
          <span aria-hidden="true">+</span>
          Nuevo chat
        </button>

        <!-- Selector del tema general (cambia las variables CSS) -->
        <label class="tema">
          <span>Tema</span>
          <select :value="tema" @change="cambiarTema($event.target.value)">
            <option v-for="(t, clave) in TEMAS" :key="clave" :value="clave">
              {{ t.nombre }}
            </option>
          </select>
        </label>

        <h2>Chats</h2>

        <ul class="lista-chats">
          <li
            v-for="chat in chats"
            :key="chat.id"
            :class="{ activo: chat.id === chatActivoId }"
          >
            <button
              type="button"
              class="chat-boton"
              :title="chat.titulo"
              @click="abrirChat(chat.id)"
            >
              {{ chat.titulo }}
            </button>

            <button
              type="button"
              class="eliminar"
              :aria-label="`Eliminar chat: ${chat.titulo}`"
              title="Eliminar chat"
              @click="eliminarChat(chat.id)"
            >
              ×
            </button>
          </li>
        </ul>

        <p class="nota-barra">Los chats se guardan en este navegador.</p>
      </aside>

      <!-- Panel del chat abierto -->
      <main
        class="chat"
        :style="{ '--acento': colorActivo.valor, '--acento-suave': colorActivo.suave }"
      >
        <!-- Cabecera con el título, color del chat y selector de modelo -->
        <header class="cabecera">
          <div class="marca">
            <span class="logo" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path
                  d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                />
              </svg>
            </span>
            <div>
              <h1>{{ chatActivo?.titulo || 'Chat con Ollama' }}</h1>
              <p>Conversación local en streaming</p>

              <!-- Círculos para elegir el color de este chat -->
              <div class="colores-chat" aria-label="Color del chat">
                <span class="colores-texto">Color del chat:</span>
                <button
                  v-for="color in COLORES_CHAT"
                  :key="color.id"
                  type="button"
                  class="circulo-color"
                  :class="{ elegido: (chatActivo?.color || COLOR_POR_DEFECTO) === color.id }"
                  :style="{ backgroundColor: color.valor }"
                  :title="color.nombre"
                  :aria-label="`Usar color ${color.nombre}`"
                  :aria-pressed="(chatActivo?.color || COLOR_POR_DEFECTO) === color.id"
                  @click="cambiarColorChat(color.id)"
                ></button>
              </div>
            </div>
          </div>

          <label class="selector">
            <span>Modelo</span>
            <select
              v-model="modelo"
              :disabled="enviando || cargandoModelos || modelos.length === 0"
            >
              <option v-if="cargandoModelos" value="">Cargando…</option>
              <option v-else-if="modelos.length === 0" value="">Sin modelos</option>
              <option v-for="m in modelos" :key="m.name" :value="m.name">
                {{ m.name }}
              </option>
            </select>
          </label>
        </header>

        <!-- Mensaje de error (conexión, modelos, API...) -->
        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <!-- Lista de mensajes -->
        <section ref="listaMensajes" class="mensajes" aria-label="Mensajes">
          <div v-if="mensajes.length === 0" class="vacio">
            <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
              <path
                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
              />
            </svg>
            <p>Escribe un mensaje para empezar.</p>
          </div>

          <div
            v-for="(m, i) in mensajes"
            :key="i"
            class="fila"
            :class="m.rol"
          >
            <div class="burbuja">
              <!-- Mientras la respuesta está vacía, mostramos "Pensando…" -->
              <span v-if="m.contenido">{{ m.contenido }}</span>
              <span
                v-else-if="enviando && i === mensajes.length - 1"
                class="pensando"
              >
                Pensando…
              </span>
            </div>
          </div>
        </section>

        <!-- Cuadro de texto y botón Enviar -->
        <form class="entrada" @submit.prevent="enviar">
          <textarea
            ref="cajaTexto"
            v-model="texto"
            rows="1"
            placeholder="Escribe tu mensaje…"
            title="Enter para enviar, Shift+Enter para nueva línea"
            :disabled="enviando"
            @keydown.enter="alPulsarEnter"
          ></textarea>

          <button
            type="submit"
            :disabled="enviando || !texto.trim() || !modelo"
          >
            {{ enviando ? 'Respondiendo…' : 'Enviar' }}
          </button>
        </form>

        <!-- Acciones y aviso de uso responsable -->
        <div class="acciones-chat">
          <button type="button" class="enlace-accion" @click="mostrarAcerca = !mostrarAcerca">
            {{ mostrarAcerca ? 'Ocultar información' : 'Acerca de este asistente' }}
          </button>

          <button
            type="button"
            class="enlace-accion peligro"
            :disabled="mensajes.length === 0"
            @click="limpiarConversacion"
          >
            Limpiar conversación
          </button>
        </div>

        <!-- Panel con información del modelo y recomendaciones -->
        <div v-if="mostrarAcerca" class="acerca" aria-label="Acerca de este asistente">
          <p><strong>Modelo:</strong> {{ modelo || 'Sin modelo seleccionado' }}</p>
          <p><strong>Tamaño:</strong> {{ formatearTamano(modeloSeleccionado?.size) }}</p>
          <p><strong>Ejecución:</strong> 100% local en este equipo con Ollama. Tus mensajes no se envían a la nube.</p>
          <p><strong>Limitaciones:</strong></p>
          <ul>
            <li>Puede equivocarse o inventar datos.</li>
            <li>Es un modelo pequeño, con capacidad limitada.</li>
            <li>No sustituye fuentes confiables ni asesoramiento profesional.</li>
          </ul>
          <p><strong>Recomendación:</strong> verifica la información importante antes de usarla.</p>
        </div>

        <!-- Aviso visible sobre el uso de la IA -->
        <p class="aviso-ia">
          Modelo local: <strong>{{ modelo || 'sin seleccionar' }}</strong>, ejecutado en este equipo con
          Ollama. Tus mensajes no se envían a la nube. Las respuestas pueden contener errores:
          verifícalas antes de usarlas.
        </p>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* Valores por defecto del tema (luego JS los cambia al elegir otro). */
:global(:root) {
  --fondo: #f1f5f9;
  --fondo-a: #dbeafe;
  --fondo-b: #ede9fe;
  --panel: #ffffff;
  --panel-borde: #e2e8f0;
  --texto: #0f172a;
  --muted: #64748b;
  --barra: #0f172a;
  --barra-texto: #e2e8f0;
  --barra-muted: #94a3b8;
  --barra-hover: #1e293b;
  --barra-activo: #334155;
  --boton: #2563eb;
  --boton-hover: #1d4ed8;
  --boton-texto: #ffffff;
  --entrada-fondo: #f8fafc;
  --entrada-borde: #cbd5e1;
  --burbuja-asistente: #ffffff;
  --burbuja-asistente-texto: #1e293b;
  --burbuja-asistente-borde: #e2e8f0;
  --sombra: rgba(15, 23, 42, 0.14);
  --error-fondo: #fef2f2;
  --error-texto: #b91c1c;
  --error-borde: #fecaca;
}

/* Reinicios básicos y tipografía */
:global(*) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  background: var(--fondo);
  color: var(--texto);
}

/* Fondo que ocupa toda la pantalla y centra la tarjeta del chat */
.pagina {
  height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background:
    radial-gradient(circle at top left, var(--fondo-a) 0, transparent 45%),
    radial-gradient(circle at bottom right, var(--fondo-b) 0, transparent 45%),
    var(--fondo);
  color: var(--texto);
}

/* Tarjeta principal: barra lateral + chat */
.contenedor {
  width: min(1120px, 100%);
  height: min(860px, 100%);
  display: flex;
  overflow: hidden;
  background: var(--panel);
  border: 1px solid var(--panel-borde);
  border-radius: 20px;
  box-shadow: 0 24px 60px var(--sombra);
}

/* Barra lateral con la lista de chats */
.barra {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 260px;
  flex-shrink: 0;
  padding: 16px;
  color: var(--barra-texto);
  background: var(--barra);
}

.nuevo-chat {
  padding: 10px 12px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  color: var(--boton-texto);
  background: var(--boton);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.nuevo-chat:hover {
  background: var(--boton-hover);
}

/* Selector de tema en la barra lateral */
.tema {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tema span,
.barra h2 {
  margin: 0 4px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--barra-muted);
}

.tema select {
  padding: 8px 10px;
  font: inherit;
  font-size: 0.85rem;
  color: var(--barra-texto);
  background: var(--barra-hover);
  border: 1px solid var(--barra-activo);
  border-radius: 8px;
  cursor: pointer;
}

.barra h2 {
  margin-top: 4px;
}

.lista-chats {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.lista-chats li {
  display: flex;
  align-items: center;
  gap: 4px;
  border-radius: 10px;
}

.lista-chats li:hover,
.lista-chats li.activo {
  background: var(--barra-hover);
}

.lista-chats li.activo {
  background: var(--barra-activo);
}

.chat-boton {
  flex: 1;
  min-width: 0;
  padding: 10px;
  overflow: hidden;
  font: inherit;
  font-size: 0.88rem;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--barra-texto);
  background: none;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  opacity: 0.85;
}

.lista-chats li.activo .chat-boton {
  font-weight: 600;
  opacity: 1;
}

.eliminar {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  margin-right: 4px;
  padding: 0;
  font-size: 1.1rem;
  line-height: 1;
  color: var(--barra-muted);
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.eliminar:hover {
  color: #fecaca;
  background: rgba(239, 68, 68, 0.18);
}

.nuevo-chat:focus-visible,
.chat-boton:focus-visible,
.eliminar:focus-visible,
.tema select:focus-visible,
.circulo-color:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 1px;
}

.nota-barra {
  margin: 0 4px;
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--barra-muted);
}

/* Panel del chat abierto */
.chat {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--panel);
}

/* Cabecera */
.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 20px;
  background: var(--panel);
  border-bottom: 3px solid var(--acento);
}

.marca {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  color: #ffffff;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--acento), var(--acento-suave));
}

/* Iconos SVG de la cabecera y del estado vacío */
.logo svg,
.vacio svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.marca h1 {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.2;
  color: var(--texto);
}

.marca p {
  margin: 3px 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}

/* Círculos para elegir el color del chat */
.colores-chat {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

.colores-texto {
  font-size: 0.72rem;
  color: var(--muted);
}

.circulo-color {
  width: 18px;
  height: 18px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 50%;
  cursor: pointer;
  opacity: 0.75;
  transition: transform 0.1s ease, opacity 0.1s ease;
}

.circulo-color:hover {
  opacity: 1;
  transform: scale(1.15);
}

.circulo-color.elegido {
  opacity: 1;
  border-color: var(--texto);
  box-shadow: 0 0 0 2px var(--panel);
}

/* Selector de modelo */
.selector {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.selector span {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}

.selector select {
  width: 100%;
  max-width: 260px;
  padding: 8px 10px;
  font: inherit;
  font-size: 0.88rem;
  color: var(--texto);
  background: var(--entrada-fondo);
  border: 1px solid var(--entrada-borde);
  border-radius: 10px;
  cursor: pointer;
}

.selector select:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}

.selector select:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

/* Aviso de error */
.error {
  margin: 12px 20px 0;
  padding: 10px 12px;
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--error-texto);
  background: var(--error-fondo);
  border: 1px solid var(--error-borde);
  border-radius: 10px;
  overflow-wrap: anywhere;
}

/* Zona de mensajes con scroll */
.mensajes {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 20px;
  overflow-y: auto;
  background: var(--entrada-fondo);
}

/* Estado vacío (aún no hay mensajes) */
.vacio {
  margin: auto;
  text-align: center;
  color: var(--muted);
}

.vacio svg {
  color: var(--barra-muted);
}

.vacio p {
  margin: 8px 0 0;
  font-size: 0.95rem;
}

/* Cada fila contiene una burbuja; el usuario va a la derecha */
.fila {
  display: flex;
}

.fila.user {
  justify-content: flex-end;
}

.burbuja {
  max-width: 78%;
  padding: 11px 15px;
  font-size: 0.95rem;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  border-radius: 16px;
}

.fila.assistant .burbuja {
  color: var(--burbuja-asistente-texto);
  background: var(--burbuja-asistente);
  border: 1px solid var(--burbuja-asistente-borde);
  border-bottom-left-radius: 5px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.fila.user .burbuja {
  color: #ffffff;
  background: linear-gradient(135deg, var(--acento), var(--acento-suave));
  border-bottom-right-radius: 5px;
}

/* Indicador mientras el modelo aún no ha escrito nada */
.pensando {
  font-style: italic;
  color: var(--muted);
  animation: latido 1.2s ease-in-out infinite;
}

@keyframes latido {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

/* Pie con el cuadro de texto y el botón */
.entrada {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 14px 20px;
  background: var(--panel);
  border-top: 1px solid var(--panel-borde);
}

.entrada textarea {
  flex: 1;
  min-height: 46px;
  max-height: 140px;
  padding: 12px 14px;
  font: inherit;
  font-size: 0.95rem;
  line-height: 1.4;
  color: var(--texto);
  background: var(--entrada-fondo);
  border: 1px solid var(--entrada-borde);
  border-radius: 12px;
  resize: none;
  field-sizing: content; /* Crece con el texto en navegadores compatibles */
}

.entrada textarea::placeholder {
  color: var(--muted);
}

.entrada textarea:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 1px;
}

.entrada textarea:disabled {
  opacity: 0.7;
}

.entrada button {
  height: 46px;
  padding: 0 22px;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--boton-texto);
  background: var(--boton);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.entrada button:hover:not(:disabled) {
  background: var(--boton-hover);
}

.entrada button:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}

.entrada button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

/* Acciones bajo el cuadro de mensaje */
.acciones-chat {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 0 20px 10px;
  background: var(--panel);
}

.enlace-accion {
  padding: 0;
  font: inherit;
  font-size: 0.8rem;
  color: var(--acento);
  text-decoration: underline;
  background: none;
  border: none;
  cursor: pointer;
}

.enlace-accion:hover:not(:disabled) {
  opacity: 0.8;
}

.enlace-accion.peligro {
  color: var(--muted);
}

.enlace-accion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
  border-radius: 4px;
}

.enlace-accion:disabled {
  cursor: not-allowed;
  opacity: 0.5;
  text-decoration: none;
}

/* Panel "Acerca de este asistente" */
.acerca {
  margin: 0 20px 10px;
  padding: 12px 14px;
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--texto);
  background: var(--entrada-fondo);
  border: 1px solid var(--panel-borde);
  border-left: 4px solid var(--acento);
  border-radius: 10px;
}

.acerca p {
  margin: 0 0 6px;
}

.acerca p:last-child {
  margin-bottom: 0;
}

.acerca ul {
  margin: 0 0 6px;
  padding-left: 18px;
}

.acerca li {
  margin-bottom: 2px;
}

/* Aviso visible de uso responsable */
.aviso-ia {
  margin: 0;
  padding: 10px 20px 14px;
  font-size: 0.76rem;
  line-height: 1.5;
  color: var(--muted);
  background: var(--panel);
  border-top: 1px solid var(--panel-borde);
}

.aviso-ia strong {
  color: var(--texto);
}

/* En pantallas pequeñas, la barra lateral pasa arriba y el chat ocupa el resto */
@media (max-width: 760px) {
  .pagina {
    padding: 0;
  }

  .contenedor {
    height: 100dvh;
    flex-direction: column;
    border: none;
    border-radius: 0;
  }

  .barra {
    width: 100%;
    gap: 8px;
    padding: 10px 12px;
  }

  .nuevo-chat {
    align-self: flex-start;
    padding: 8px 12px;
  }

  .barra h2,
  .nota-barra {
    display: none;
  }

  .lista-chats {
    flex: none;
    flex-direction: row;
    padding-bottom: 2px;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .lista-chats li {
    flex: 0 0 170px;
  }

  .cabecera,
  .entrada {
    padding: 12px 14px;
  }

  .acciones-chat {
    padding: 0 14px 8px;
  }

  .acerca {
    margin: 0 14px 8px;
  }

  .aviso-ia {
    padding: 10px 14px 12px;
  }

  .selector {
    width: 100%;
  }

  .selector select {
    max-width: none;
  }

  .mensajes {
    padding: 16px 14px;
  }

  .burbuja {
    max-width: 88%;
  }
}
</style>

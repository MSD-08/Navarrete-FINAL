# Conectar el formulario con Google Sheets

Guía paso a paso para que las solicitudes de "Iniciar Proyecto" se guarden
automáticamente en tu hoja de cálculo.

**Tiempo estimado:** 10 minutos. No necesitas saber programar.

**Hoja destino:**
https://docs.google.com/spreadsheets/d/1GYQ41mDKe0N_vwtyV7XqyGVx9J0XaTNHKe67roItie4/edit

---

## ¿Por qué hace falta esto?

Un sitio web estático no puede escribir directamente en Google Sheets: Google
exige autenticación, y meter esas credenciales en el código del navegador
sería inseguro (cualquier visitante podría verlas y usarlas).

La solución oficial de Google es un **Apps Script** publicado como aplicación
web. Vive dentro de tu propia cuenta, recibe los datos del formulario y los
escribe en la hoja. Nada sensible queda expuesto en el sitio.

---

## Paso 1 — Abre el editor de Apps Script

1. Abre tu hoja de cálculo (el enlace de arriba).
2. En el menú, ve a **Extensiones → Apps Script**.
3. Se abre una pestaña nueva con un editor de código.

---

## Paso 2 — Pega el script

1. Borra todo el contenido que aparezca por defecto (normalmente
   `function myFunction() { }`).
2. Abre el archivo **`google-apps-script.gs`** que viene en esta misma carpeta
   `setup/`, copia **todo** su contenido y pégalo en el editor.
3. Arriba a la izquierda, dale un nombre al proyecto, por ejemplo
   *Navarrete — Formulario web*.
4. Guarda con el icono del disquete (o `Ctrl+S` / `Cmd+S`).

### Opcional: recibir un correo por cada solicitud

Dentro del script, cerca del inicio, verás esta línea:

```javascript
var NOTIFY_EMAIL = '';
```

Si quieres recibir un aviso por correo cada vez que alguien llene el
formulario, pon ahí tu email entre las comillas:

```javascript
var NOTIFY_EMAIL = 'Gabriela@navarreteevents.com';
```

Si lo dejas vacío, simplemente no se manda ningún correo.

---

## Paso 3 — Publica el script como aplicación web

1. Arriba a la derecha, haz clic en **Implementar → Nueva implementación**.
2. Junto a "Seleccionar tipo", haz clic en el engrane ⚙️ y elige
   **Aplicación web**.
3. Configura así:
   - **Descripción:** `Formulario Navarrete` (o lo que prefieras)
   - **Ejecutar como:** **Yo** (tu cuenta)
   - **Quién tiene acceso:** **Cualquier usuario** ← *muy importante*
4. Haz clic en **Implementar**.

> **Sobre "Cualquier usuario":** esto permite que el formulario del sitio
> pueda enviar datos sin pedirle a cada visitante que inicie sesión en Google.
> El script solo sabe **agregar filas** a esa hoja — nadie puede leer tu hoja,
> ni ver tus otros archivos, ni entrar a tu cuenta a través de esta URL.

---

## Paso 4 — Autoriza los permisos

La primera vez, Google te pedirá autorización:

1. Haz clic en **Autorizar acceso** y elige tu cuenta de Google.
2. Verás una pantalla que dice *"Google no ha verificado esta aplicación"*.
   Es normal: **tú** eres quien la acaba de crear, y Google solo verifica
   aplicaciones públicas distribuidas a terceros.
3. Haz clic en **Configuración avanzada** (abajo a la izquierda).
4. Haz clic en **Ir a Navarrete — Formulario web (no seguro)**.
5. Haz clic en **Permitir**.

---

## Paso 5 — Copia la URL

Al terminar la implementación, Google te muestra una **URL de la aplicación
web**. Se ve parecida a esto:

```
https://script.google.com/macros/s/AKfycbx.../exec
```

**Cópiala.** (Debe terminar en `/exec`, no en `/dev`.)

---

## Paso 6 — Pégala en el sitio

1. Abre el archivo **`js/config.js`** del sitio.
2. Busca esta línea (cerca de la línea 60):

```javascript
formEndpoint: "", // PLACEHOLDER — paste the Apps Script /exec URL here
```

3. Pega tu URL entre las comillas:

```javascript
formEndpoint: "https://script.google.com/macros/s/AKfycbx.../exec",
```

4. Guarda el archivo y sube el sitio a tu hosting.

---

## Paso 7 — Prueba que funcione

1. Abre el sitio y ve a **Iniciar Proyecto**.
2. Llena el formulario completo y envíalo.
3. Deberías ver el mensaje **"RECIBIMOS TU HISTORIA."**
4. Abre tu hoja de cálculo: debe aparecer una pestaña llamada
   **Solicitudes** con una fila nueva.

La primera vez, el script crea la pestaña y los encabezados automáticamente.

---

## Qué se guarda en cada fila

| Columna | Contenido |
|---|---|
| Fecha de solicitud | Cuándo se envió el formulario |
| Nombre | Nombre completo |
| Email | Correo |
| Teléfono / WhatsApp | Teléfono |
| Tipo de evento | Boda, XV Años, Celebración privada, etc. |
| Fecha del evento | Fecha tentativa que indicaron |
| Lugar | Ciudad, destino o venue |
| No. de invitados | Rango de invitados |
| Esencia deseada | Íntimo, Elegante, Dramático, etc. |
| Su idea | El texto libre que escribieron |
| Idioma | `es` o `en`, según cómo navegaron el sitio |
| Página de origen | Desde qué página enviaron la solicitud |

---

## Si algo no funciona

**El formulario muestra el mensaje de error y ofrece WhatsApp**

Esto es intencional: el sitio **nunca** dice "recibimos tu historia" si el
envío no se completó de verdad. Revisa:

- ¿La URL en `config.js` termina en `/exec`?
- ¿En el Paso 3 elegiste **"Cualquier usuario"** en "Quién tiene acceso"?
- ¿Completaste la autorización del Paso 4?

**No aparecen filas en la hoja**

En el editor de Apps Script, ve a **Ver → Registros de ejecución** para ver
si hay algún error registrado.

**Modificaste el script después de publicarlo**

Los cambios no se aplican solos. Ve a **Implementar → Gestionar
implementaciones**, haz clic en el lápiz ✏️, y en "Versión" elige
**Nueva versión** → **Implementar**. La URL sigue siendo la misma.

---

## Nota de privacidad

Vas a estar guardando datos personales (nombre, email, teléfono) de tus
clientes potenciales. Dos recomendaciones:

- Comparte la hoja únicamente con quien realmente necesite verla.
- Considera publicar un Aviso de Privacidad en el sitio explicando qué datos
  recabas y para qué. El enlace ya existe en el footer, apuntando a `#`, listo
  para que le pongas tu documento.

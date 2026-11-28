# DockFly Web

Web estática oficial de **DockFly**, diseñada con una estética oscura, violeta y minimalista. Presenta fielmente las funciones reales de **DockFly para Windows (V10)** y **DockFly para Android (1.5)**, con animaciones fluidas vinculadas al scroll, sin dependencias externas ni rastreadores.

## Qué refleja de las apps reales

- **DockFly para Windows (V10 · .NET 8 x64 autocontenido)**:
  - Isla dinámica multipágina con **Música** (Spotify, Chrome, Edge, Firefox, Brave, Opera y VLC + luz del color del álbum, favoritos y copiar canción), **Calendario mensual**, **Monitor de rendimiento** (CPU, RAM, espacio en disco y velocidad Wi‑Fi en Mbps) y **Batería** con autonomía restante.
  - **Privacidad activa**: testigos luminosos en tiempo real cuando una aplicación utiliza la **cámara** o el **micrófono**.
  - **Avisos integrados y gestos**: auriculares Bluetooth con porcentaje exacto de batería, conexión USB, notificaciones limpias de Windows (WhatsApp, Telegram, Discord, Teams, Outlook…), ajuste de volumen con la rueda del ratón sobre la isla y arrastrar archivos a la isla.
  - **Personalización completa**: 7 colores de acento (*Violeta, Azul, Verde, Naranja, Rosa, Cian, Blanco*), 4 estilos de animación (*Suave, Rebote, Elástico, Rápido*), opacidad, redondez e inicio con Windows.
- **DockFly para Android (1.5 · Android 10+) & DockFly Portal**:
  - Escáner QR + enlace local con **token aleatorio de 32 caracteres** y portal web local integrado (permite enviar también desde un navegador móvil en la misma Wi‑Fi).
  - Cola multiselección de fotos, vídeos y documentos de **hasta 512 MB por archivo**, deslizando la tarjeta al **borde izquierdo o derecho** con vibración háptica y confirmación previa en el PC.
  - **Biblioteca local**, **Historial de envíos**, pantallas a **60 / 90 / 120 Hz**, tema Claro/Oscuro e idioma Español/Inglés.

## Características interactivas de la web

- **Cabecera flotante tipo Isla Dinámica** con indicador activo de sección (*ScrollSpy*).
- **La Isla en vivo (5 modos + selector de 7 colores de acento)**: escenario *sticky* que transforma la isla entre *Música*, *Avisos*, *Sistema*, *Privacidad* y *Portal* y permite probar en directo los 7 colores de acento reales de la app.
- **Bento de 6 tarjetas ilustradas con CSS puro** e inclinación 3D reactiva al puntero.
- **Demo interactiva bidireccional de Portal**: selector de archivos y arrastre físico hacia el **borde izquierdo o derecho** del móvil con destello en ambos laterales y recepción en el PC.
- **Privacidad por diseño**: sin cookies de analítica ni publicidad y sin fuentes remotas; la preferencia del aviso se guarda únicamente en `localStorage`.

## Cómo abrir

Abre `index.html` directamente en tu navegador o sirve la carpeta con cualquier servidor estático local (por ejemplo, Live Server en VS Code).

## Paquetes descargables (`assets/`)

- **Windows V10.0**: `assets/DockFly-Windows-V10.zip` (72,5 MB)
- **Android 1.5**: `assets/DockFly-Android-1.5.apk` (58,4 MB)

Para publicar una nueva versión, sustituye el archivo correspondiente en `assets/` y actualiza el número de versión y el tamaño en `index.html` y `downloads.html`.

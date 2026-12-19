# Asistente guiado `? Ayuda`

Módulo independiente y sin API (HTML/CSS/JS puro) para agregar el botón flotante de ayuda bilingüe (`ES`/`EN`) a cualquier versión del sitio. Detecta el idioma desde `?lang=en` o `<html lang="en">` y registra clics en `gtag`/`dataLayer` si están presentes.

## Archivos

- `asistente-hp.css`
- `asistente-hp.js`

## Cómo agregarlo a otra versión

1. Copia `asistente-hp.css` y `asistente-hp.js` en la carpeta `assets/` de la versión.
2. Agrega estas dos líneas dentro del `<head>` de cada HTML:

```html
<link rel="stylesheet" href="assets/asistente-hp.css">
<script defer src="assets/asistente-hp.js" data-auto="1"></script>
```

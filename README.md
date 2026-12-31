# Camila Otegui, CV web

Sitio estático en español e inglés, sin dependencias.

- **Textos:** `content/es.json` y `content/en.json`
- **Estilos:** `public/style.css`
- **Generar el sitio:** `npm run build` (crea `dist/`)
- **Regenerar los PDF tras cambiar los textos:** `powershell -File scripts/pdf.ps1`

## Agregar un proyecto

1. Copiá la carpeta `projects/_plantilla` y ponele un nombre corto, por ejemplo `projects/tablero-ventas` (minúsculas, números y guiones).
2. Completá `proyecto.json`. Solo son obligatorios `titulo` y `resumen`. Podés sumar una parte `en` con los mismos campos; si falta, la web en inglés usa el texto en español.
3. Sumá los archivos que tengas. La web los reconoce por el nombre:
   - `portada.png` (o jpg, webp, svg): imagen de la tarjeta
   - cualquier otra imagen: se muestra en la página del proyecto
   - `demo.html`: se puede usar dentro de la página
   - cualquier `.pdf`: se puede leer dentro de la página
4. Los enlaces van en `web`, `codigo` y `video`.

Todo lo que subas es público: revisá que no haya datos de empresas ni de personas.

Con Vercel vinculado a este repositorio, cada cambio en `main` se publica solo.

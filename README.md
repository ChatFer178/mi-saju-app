# Mi Saju

App estática en español. Calcula el elemento del tronco celeste del día de nacimiento y permite comparar dos cartas. Usa la fecha civil local y el calendario gregoriano. La fecha vive en la memoria de la página y la carta PNG y el enlace para amigos solo llevan información del elemento.


La hora de nacimiento es opcional y se interpreta como hora local del reloj. El pilar de la hora usa bloques de dos horas y la regla 五鼠遁 para obtener el tronco a partir del día civil ingresado. En el bloque 子 (23:00–00:59) hay distintas convenciones. A las 23:00–23:59 Mi Saju conserva el tronco del día civil ingresado y muestra una segunda lectura para las escuelas que usan el tronco de la hora 子 del día siguiente (야자시/조자시). Según la escuela, también puede variar el momento en que cambia el pilar del día. El maestro del día cambia a medianoche y siempre determina el elemento de la carta. La hora y su pilar se excluyen del PNG y del enlace.

## Desarrollo

Usa Node.js 24 y npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

El resultado de la compilación está en `dist/`. Para regenerar la tipografía, instala FontTools con soporte Brotli (`pip install 'fonttools[woff]'`) y ejecuta `npm run subset:fonts`. Puedes indicar la ruta de la colección Noto Serif CJK Regular con `MI_SAJU_CJK_SOURCE`. El archivo WOFF2 incluye los caracteres CJK usados por la interfaz. Las demás letras usan fuentes del sistema.

Para regenerar la imagen social, ejecuta `npx playwright install chromium` y luego `npm run make:og`. Para regenerar los iconos PNG a partir del sello SVG, ejecuta `npm run make:icons`. Ambos scripts admiten un Chromium instalado mediante `MI_SAJU_CHROMIUM`.

## Deploy to GitHub Pages

1. En el repositorio de destino, abre **Settings → Pages** y elige **GitHub Actions** como origen.
2. En **Settings → Secrets and variables → Actions → Variables**, configura `VITE_BASE` como `/mi-saju/` para ese subdirectorio o `/` para un sitio en la raíz. Si se omite, se usan rutas de recursos relativas (`./`).
3. Configura `VITE_SITE_URL` como la URL pública del sitio, por ejemplo `https://user.github.io/mi-saju/`. La compilación agrega la URL canónica, `og:url` y una URL absoluta para `og:image`. El flujo de GitHub Pages requiere esta variable. En compilaciones locales sin ella, se omiten las dos primeras etiquetas y se usa `./og.png` para la imagen.
4. En **Actions → Deploy to GitHub Pages**, ejecuta el flujo manualmente. Publica el directorio `dist/` después de pasar las pruebas y compilar.

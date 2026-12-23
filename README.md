<!-- RLR · Ricardo López Reyero -->
# Login de CapitalTorreon

**Ver en vivo: https://login.capitaltorreon.com**

Un solo login con Google para todos los servicios de CapitalTorreon. Google solo conoce **un** origen autorizado (`https://login.capitaltorreon.com`); cada servicio nuevo no necesita tocar Google Cloud nunca.

## Cómo entra un servicio (dos líneas)

En cualquier página, antes de `</body>`:

```html
<div data-login-ct style="position:fixed;top:12px;right:12px;z-index:9999"></div>
<script src="https://login.capitaltorreon.com/login.js" defer></script>
```

El `div` se llena solo y es discreto: sin sesión, un botón enmarcado que dice «Login» (no hay registro: se entra con Google y ya); con sesión, solo la foto (o la inicial). Al tocar la foto sale quién eres, «Mis datos» y «Salir», nada más. Puede ir donde quieras (dentro del encabezado, por ejemplo). **Todo funciona sin entrar; entrar solo agrega.**

**Dos formatos, según convenga:**

| Formato | Etiqueta | Sin sesión | Con sesión | Dónde va |
|---|---|---|---|---|
| Chico | `<div data-login-ct></div>` | botón enmarcado «Login» | solo la foto | encabezados, barras laterales, junto a otros iconos |
| Ancho | `<div data-login-ct="ancho"></div>` | botón «Login» a todo lo ancho | ficha con foto y nombre | puertas de entrada, portadas, modales de cuenta |

`data-texto="Entrar a mi tablero"` en el div cambia el texto del botón ancho. Desde JavaScript: `LoginCT.montar(el)` o `LoginCT.montar(el, 'ancho')`.

- Quien ya entró en cualquier otro servicio de la casa **aparece dentro sin pulsar nada**: `login.js` le pregunta a la casa en un marco invisible (`/renovar`) y, si hay sesión, monta la ficha al instante. La sesión se renueva sola una vez al día (al abrir), y con ella llegan la foto y el nombre al día: basta entrar con Google en un equipo para que la foto nueva aparezca en los demás. A algunas cuentas de empresa (Workspace) Google no les pone la foto en la entrada aunque la tengan pública: se queda la última guardada (KV `foto:<sub>`, que puede ser una copia de la casa en `/foto/<id>.jpg`, KV `fotoimg:<id>`), y si no hay ninguna, sale la inicial.
- `LoginCT.quien()` → `{ sub, email, name, picture, exp }` si hay sesión vigente, o `null`.
- `LoginCT.pase()` → el pase firmado, para mandarlo al servidor del servicio.
- `LoginCT.entrar()` / `LoginCT.entrar(true)` (elegir otra cuenta) / `LoginCT.salir()` (sale aquí y de la casa).
- `LoginCT.al(fn)` avisa cuando alguien acaba de entrar; `LoginCT.montar(el)` / `LoginCT.montar(el, 'ancho')` pinta el botón o la ficha en otro elemento.
- **Preferencias con la cuenta:** `data-prefs="clave1,clave2"` en la etiqueta del script declara qué claves de `localStorage` son personalización; se guardan por persona y por servicio (`/api/prefs`), se aplican en cualquier equipo, cambian al cambiar de cuenta y se limpian al salir. `LoginCT.alPrefs(fn)` las aplica en vivo; sin eso, la página se recarga una vez.
- **Superpoderes y Mi cuenta** (`/cuenta`): texto grande, contraste, menos movimiento, silencio y modo noche para toda la casa (clases en `<html>`, `LoginCT.casa()`, `LoginCT.alCasa(fn)`); uso por servicio (`/api/uso`); ver y borrar todo lo guardado (`/api/cuenta`).
- **La foto** es la de Google tal cual, sin filtro: se pide a 192 px para que se vea nítida, recortada al centro en círculo de 42 px, con aro blanco y sombra. Si no carga, queda la inicial. El menú **sale de la foto** (crece desde ella) y al cerrarse **regresa a ella**; se cierra al tocar afuera, con Esc o al mover la página.
- **Al tocar la foto** sale solo la persona (nombre y correo), «Mis datos» y «Salir». Desde el 8-dic-2026 ya no lista los demás servicios: cada producto se usa solo, sin confundir con otros. `publico/servicios.json` sigue sirviendo para que la página de entrar diga «Login a Noticias» (el nombre del servicio al que se va).

Ya está en: capitaltorreon.com, Mina, 2048, Carreteras, Cupido, Video Room, La Vela, Ranitas · Pedidos y Noticias.

En el Worker del servicio, para no confiar en el navegador, copia [`publico/verificar.js`](publico/verificar.js) y:

```js
import { verificarPase } from "./verificar.js";
const quien = await verificarPase(pase, "mi-servicio.capitaltorreon.com");   // null si no sirve; si no, { sub, email, name, picture }
```

La verificación es local, con la llave pública de `/.well-known/jwks.json` (se trae una vez por hora). También existe `POST /api/verificar` `{ pase }` para quien prefiera preguntar.

## El camino del login

Por qué existe este servicio, qué camino dejamos atrás y las reglas para no tropezar otra vez: [docs/El_Camino_del_Login_v1_2026-10-04_1135.md](docs/El_Camino_del_Login_v1_2026-10-04_1135.md).

## Qué hay

| Archivo | Qué es |
|---|---|
| `src/index.js` | El Worker: `/api/cliente`, `POST /api/entrar` (verifica con Google y firma el pase ES256), `/.well-known/jwks.json`, `POST /api/verificar` |
| `publico/index.html` | La página de entrar (botón oficial de Google) |
| `publico/login.js` | El script para cualquier página |
| `publico/verificar.js` | La verificación para cualquier Worker |
| `publico/jwks.json` | La llave pública |

A dónde se puede volver: solo `*.capitaltorreon.com`, `*.superleads.mx`, `*.ricardolopezreyero.com`, `veme.la` (Video Room) y `localhost` (pruebas).

**Refrescar en silencio (`?volver=…&callado=1`).** Para traer la foto y el nombre al día sin molestar: con sesión de la casa regresa con el pase como siempre; sin sesión regresa a `volver` tal cual, sin pantalla de entrar. veme.la lo usa al abrir el monedero solo si el navegador ya no tiene pase.

**Cuánto dura la sesión.** La de la casa (cookie `ct_sesion`), 400 días desde la última visita, el máximo de los navegadores; se renueva sola. El pase que recibe cada servicio, 30 días (`DIAS`).

**La foto al día desde un servidor.** `POST /api/verificar` responde con la última foto que la casa conoce, no con la del día en que se firmó el pase. En la página, `window.LoginCTYo` deja que un servicio con sesión propia diga de quién es, y la esquina enseña su foto aunque ya no haya pase.

**Desde Instagram, TikTok, Facebook…** Google no deja entrar en el navegador de esas apps: la página de Login lo dice y da la salida (abrir en el navegador en Android, copiar la liga en iPhone).

## Secretos y variables

- `LLAVE_PRIVADA` (secreto del Worker): la llave privada ES256, en JWK. Se generó una vez y vive fuera del repo (`~/.llave-login-capitaltorreon.json`). Si se pierde, se genera otra, se publica su pública en `jwks.json` y todas las sesiones viejas caducan.
- `GOOGLE_CLIENT_ID` (variable en `wrangler.jsonc`): el cliente OAuth «CapitalTorreon» de Google Cloud, proyecto `capitaltorreon`, con un solo origen autorizado: `https://login.capitaltorreon.com`.

## Probar y publicar

```bash
cd ~/Desktop/HTML/Login_CapitalTorreon
```

```bash
npx wrangler deploy
```

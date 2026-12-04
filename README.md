# Corte del día en tiempo real · Licencias Félix Cuevas

Los tres capturan durante el día en `index.html` (computadora o celular). Tu `Final.html` se va llenando solo con esos datos. Al cierre, solo se escriben los folios finales, se revisa que el cuadre esté en verde y se imprime con los botones de siempre.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | **Pantalla de captura** (nueva). Es la página que abre el enlace de GitHub Pages. |
| `Final.html`, `script.js`, `styles.css` | Tu corte, con los cambios de abajo. |
| `config.js` | **Aquí se pega la configuración de Firebase** (un solo lugar para las dos páginas). |
| `sync.js` | Guarda y lee los datos del día (Firebase o modo demostración). |
| `corte-sync.js` | Llena `Final.html` con la captura y guarda lo que escriban a mano. |
| `CDMX.jpg`, `MAR.jpg`, `ajolote.jpg`, `acta.jpg` | Logos para la impresión. |
| `database.rules.json` | Reglas de seguridad para Firebase. |

## Uso diario

**Ventanillas (Luis = Ventanilla 1 · Itzel = Ventanilla 2)**
- Arriba se elige quién eres. La pantalla muestra en grande «Ventanilla 1 · Luis» o «Ventanilla 2 · Itzel» (con su color). Cambiar al otro operador pide confirmación.
- Cuando la persona pasa a foto: «+ Registrar siguiente licencia» (o la **casilla azul** de la hora actual) → **2 toques**:
  1. Persona y tipo de cita en un solo botón: *Hombre · SEMOVI / Finanzas / Sin cita* o *Mujer · SEMOVI / Finanzas / Sin cita*.
  2. Trámite (los verdes llevan «(V)» y los morados «(M)»). Se guarda al instante.
- Después de registrar aparece un aviso abajo durante **10 segundos** con **«Deshacer»**.
- Dentro de la misma hora se puede quitar una marca (pide confirmación). La tecla **Escape** cierra el panel.
- **Corregir una hora pasada:** tocar la casilla ya marcada → «Sí, corregir» → cambiar persona, cita o trámite → «Guardar corrección» (o «Quitar marca», con doble toque). Cada corrección queda guardada en `auditoria` (quién, cuándo, antes y después). Las casillas vacías de horas pasadas no se abren.
- Si el panel se abrió a las 10:59 y el trámite se elige a las 11:00, aparece el botón «Guardar en 11:00 · casilla #N» para no perder la captura.
- **Mica cancelada:** verde o morada + folio → «Registrar». El folio se guarda tal cual, con sus ceros a la izquierda.

**Citas, turnos y fila** (en la misma pantalla)
- Citas registradas de SEMOVI y SAF/Finanzas, turnos a dar sin cita y personas en fila.
- Una cita de SEMOVI o Finanzas cuenta como atendida al registrar la licencia con ese tipo de cita.

**Reportes de las 9:00, 12:00, 15:00 y 18:00**
- 10 minutos antes (8:50, 11:50, 14:50 y 17:50) aparece un aviso rojo arriba y suena un pitido.
- En cada reporte solo se escriben **personas en fila** y **operadores en turno** (y apoyos a las 9:00). Cada reporte guarda sus propias cifras. Lo demás sale de la captura:
  - **Nueva Permanente = NP + Rep. NP + Digital NP (DNP)**
  - **Impresión de Digitales a Físicas = solo Digital NP (DNP).** Es un desglose informativo: esas licencias **ya están contadas** en Nueva Permanente y no se suman aparte.
  - **Otras licencias emitidas = todas las verdes** (Nueva A, Renovación A, Reposición 3 años, **Digital 3 años**, Permiso, Rep. permiso, Rep. permanente)
  - Total del día = Nueva Permanente + Otras.
- «Copiar mensaje» deja el texto listo para pegarlo en WhatsApp o en un correo. «Marcar como enviado» guarda las cifras de ese momento y quita el aviso.

**Proyección**
- Arriba, una línea responde «¿Podemos dar más turnos?»: verde (sí, hasta #N), amarillo (con cuidado) o rojo (no). Debajo siguen Modo Comidas, SAF válidas y Estado del sistema.
- «Para tomar en cuenta» muestra primero lo rojo, luego lo amarillo.

**Cierre**
- «Mostrar Corte Final» abre `Final.html` del día.
- Los **folios iniciales** se escriben a mano en `Final.html` y **no se guardan** en Firebase (es intencional). Los **folios finales** sí se guardan.
- El badge del módulo 1 dice si cuadra. Si no, muestra la diferencia exacta (ej. «Folios 132 ≠ Micas 131 (dif: 1)»). Sin datos dice «Pendiente».
- Lo demás (adultos mayores, grupos vulnerables, Tesorería, etc.) se escribe a mano en `Final.html` como siempre, y también se guarda en Firebase.
- Imprimir con los botones de siempre. Para el formato físico, entra primero al módulo 6. Si se usó una segunda serie de micas verdes, aparece como «S. 4»; si no, el formato queda igual que antes.

**Pruebas con otra hora:** `index.html?prueba_hora=11:05`. Con Firebase real la página queda en **modo simulación (solo lectura)**: aparece un banner rojo y no se guarda nada. En modo demostración sí guarda (en ese navegador).

## Qué se llena solo en Final.html (campos con borde azul)

- **Módulo 1:** afluencia H/M por hora (H = HC + HS, M = MC + MS); el desglose de los 10 trámites; canceladas y **sus folios**.
- **Módulo 4:** total de citas SEMOVI, citas SEMOVI atendidas y **citas de Finanzas atendidas**.
- **Módulos 5, 6 y 7:** se calculan con tu propio `script.js`, igual que antes.

## Cambios a tus archivos

- **Folios cancelados** (la corrección que pediste): aparecen en el módulo 1, en el módulo 4, en el reporte impreso del módulo 6 («FOLIOS CANCELADOS»), en las alertas del módulo 7 y en «Mostrar en texto simple».
- **Fecha del corte:** si se abre un día anterior (`Final.html?fecha=2026-11-22`), la fecha impresa y el nombre del PDF usan ese día.
- **Gráfica de barras:** a veces calculaba alturas negativas cuando los datos cambiaban muy seguido. Ya está corregido.
- **Diseño e impresión:** no se tocaron. En `styles.css` solo se agregaron estilos al final.

## Configuración (una sola vez)

1. En <https://console.firebase.google.com>, crea un proyecto.
2. **Authentication** → activa *Correo electrónico/contraseña* → da de alta las cuentas. Luego, en **Authentication → Configuración → Acciones del usuario**, **desactiva la creación de cuentas** (registro público).
3. **Realtime Database** → crear → *Modo bloqueado* → en **Reglas**, pega `database.rules.json` y reemplaza `UID_LUIS`, `UID_ITZEL` y `UID_CORTE` por los UID de *Authentication → Users*. Solo esas cuentas podrán leer y escribir.
4. **Configuración del proyecto** → *Tus apps* → `</>` → copia `firebaseConfig` y pégalo en **`config.js`**.
5. Sube **todos** los archivos a un repositorio de GitHub → **Settings → Pages** → rama `main`, carpeta raíz.
6. En Firebase → **Authentication → Dominios autorizados**, agrega `TU_USUARIO.github.io`.

Mientras `config.js` diga `PEGA_AQUI`, todo funciona en **modo demostración**: los datos se quedan en ese navegador. Sirve para probar abriendo la captura y el corte en dos pestañas.

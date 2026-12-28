# Dogfood Report: VendeAgil

| Field | Value |
|-------|-------|
| **Date** | 2026-12-28 |
| **App URL** | file:///C:/Users/Bios%20Junin/Desktop/VendeAgil/index.html |
| **Session** | vendeagil |
| **Scope** | Rediseño Editorial (v3): verificación de (1) campos numéricos sin min/max, (2) tamaño de tarjetas Emprendedor vs Comerciante, (3) alineación de resultados y botones; más prueba funcional de las 5 calculadoras |

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 1 |
| Medium | 0 |
| Low | 0 |
| **Total** | **1** |

## Issues

### ISSUE-001: Los botones "WhatsApp" no hacen nada (handlers onclick perdidos)

| Field | Value |
|-------|-------|
| **Severity** | high |
| **Category** | functional |
| **URL** | file:///C:/Users/Bios%20Junin/Desktop/VendeAgil/index.html |
| **Repro Video** | N/A (ffmpeg no está disponible en este entorno; evidencia: capturas de pantalla + inspección del DOM) |

**Description**

Los 5 botones "WhatsApp" de copia (`.btn-copy`) de las calculadoras no tienen atributo `onclick`. Al hacer clic no ocurre nada: no se copia al portapapeles, no aparece el toast "…copiado para WhatsApp" y no hay error en consola. Comportamiento esperado (requerimiento del producto): clic → texto copiado → toast de confirmación durante 2200 ms.

Causa raíz: al reescribir `index.html` con la estructura Editorial (Fase 6) se perdieron los `onclick="copiarWhatsApp*()"` de los 5 botones. Las funciones existen en `script.js` (`copiarWhatsAppCuotas` línea 110, `copiarWhatsAppPagos` línea 156, `copiarWhatsAppDivisas` línea 212, `copiarWhatsAppPrecio` línea 260, `copiarWhatsAppImpresion` línea 310) pero ningún elemento del HTML las llama. La verificación estática de la Fase 6 chequeaba "handlers del HTML existen en JS" (dirección correcta) pero no la inversa ("funciones de copia son llamadas por el HTML"), por eso el error pasó el test.

**Repro Steps**

1. Abrir la app y completar Simulador de Cuotas: monto 1000, 6 cuotas, recargo 15%. Clic en "Calcular" → el cálculo funciona y muestra $191,67 (total $1.150,00, diferencia $150,00).
   ![Step 1](screenshots/layout-full.png)

2. Hacer clic en el botón "WhatsApp" de la misma tarjeta.
   ![Step 2](screenshots/issue-001-step-1.png)

3. **Observe:** no aparece ningún toast. La inspección del DOM devuelve "NO TOAST IN DOM" (ningún elemento `.toast`/`#toast`). La consola y la lista de page-errors están vacías: el clic no lanza ningún handler.
   ![Result](screenshots/issue-001-result.png)

**Fix aplicado:** se restauró el `onclick` correspondiente en los 5 botones `.btn-copy` de `index.html` y se re-verificó en el navegador: clic → toast "Desglose copiado para WhatsApp" (sin emojis), sin errores de consola.

---

## Verificación de los cambios solicitados (dogfood)

### 1. Campos numéricos sin mínimo/máximo — VERIFICADO ✅

- 20 campos numéricos inspeccionados en el DOM: ninguno tiene atributos `min`/`max` (`withBounds: []`).
- Casos que antes estaban limitados y ahora se aceptan sin error:
  - Monto 999.999.999 con recargo 10% en 3 cuotas → cuota $366.666.666,30 (formato es-AR correcto).
  - Recargo negativo -20% → $266.666.666,40 (no bloquea ni rompe).
  - Horas de impresión 600 (el tope anterior era 500) → aceptado y calcula.
- Envío de los 5 formularios vacíos: todas las calculadoras muestran $0,00 sin romperse; cero errores de consola y cero page-errors.

### 2. Tamaño de tarjetas Emprendedor = Comerciante — VERIFICADO ✅

- Causa original: la grilla `auto-fit` colapsaba las columnas vacías, así que la sección de 2 tarjetas (Emprendedor) ensanchaba sus tarjetas respecto a la de 3 (Comerciante).
- Fix: grilla fija de 3 columnas en escritorio (y breakpoints 2 columnas en tablet 769–1023px, 1 columna en móvil ≤768px), aplicada a ambas secciones.
- Mediciones en el DOM (viewport 1440px): todas las tarjetas de Comerciante y Emprendedor miden **357px de ancho**; dentro de cada sección las tarjetas son idénticas entre sí (357×701 y 357×1154). En móvil (768px): todas a 740px de ancho.
- Las alturas se adaptan al contenido (Impresión 3D tiene 8 campos vs 3–4 en las demás); es inherente a la cantidad de campos y no rompe la uniformidad de ancho ni el diseño de las tarjetas.

### 3. Resultados y botones a la misma altura — VERIFICADO ✅

- Fix CSS: `.result` con `margin-top: auto` (se ancla al pie de la tarjeta) + `min-height: 8.5em` (ajustado durante el dogfood de 8.25em→8.5em para igualar altura con el contenido más alto).
- Mediciones (viewport 1440px): los 5 paneles de resultado miden exactamente **136px** y comparten posiciones idénticas dentro de cada sección:
  - Comerciante: resultados 265–401 (×3), botones 423–470 (×3).
  - Emprendedor: resultados 1547–1683 (×2), botones 1705–1752 (×2).
- Se mantiene en móvil: los 5 resultados a 136px, botones consistentes.

### Prueba funcional de las 5 calculadoras — OK ✅

| Calculadora | Datos de entrada | Resultado obtenido |
|---|---|---|
| Simulador de Cuotas | 1000, 6 cuotas, 15% | Cuota $191,67 · total $1.150,00 · diferencia $150,00 |
| Medios de Pago | 1000, 10% desc., 10% rec. | Efectivo $900,00 · tarjeta $1.100,00 · "(ahorrás $100,00)" / "(+recargo $100,00)" |
| Conversión Divisas | 1000 ARS → USD @ 1200 | 0,83 USD |
| Precio y Margen | costo 100, margen 50%, impuestos 10% | Precio $165,00 · ganancia $65,00 |
| Impresión 3D | 100g @ $30/kg, 10% merma, 2h30m @ $10/h, 15m posproc., $5 extras, 100% margen | Costo $35,80 · precio $71,60 |

- Botones WhatsApp (tras fix de ISSUE-001): toast de confirmación visible y sin emojis; la copia usa `navigator.clipboard` con respaldo `execCommand`.
- Consola y page-errors: vacíos en todo el recorrido (carga, cálculos, copias, resize, envíos vacíos).

### Evidencia

- `screenshots/layout-full.png` — página completa con el cálculo de cuotas (estado previo al fix).
- `screenshots/issue-001-step-1.png` / `issue-001-result.png` — botón WhatsApp sin respuesta (repro de ISSUE-001).
- `screenshots/toast-cuotas.png` — estado tras el clic (previo al fix).
- `screenshots/responsive-768.png` / `responsive-375.png` — layout tablet y móvil.
- `screenshots/final-desktop.png` — estado final en escritorio (1440px, página completa).
- Video de repro: N/A (ffmpeg no disponible en este entorno).
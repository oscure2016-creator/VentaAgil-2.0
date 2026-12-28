// ============================================================
// VendeAgil — Lógica de las calculadoras (v3 · Editorial)
// index.html lo carga con <script src="script.js"></script>
// ============================================================

/* ---------- Utilidades ---------- */

// Formatea importes con separadores de miles legibles (es-AR).
function fmt(valor, decimales) {
    if (decimales === undefined) decimales = 2;
    return Number(valor).toLocaleString('es-AR', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
    });
}

// Lee un campo numérico; si está vacío o inválido devuelve 0.
function leerNumero(id) {
    const valor = parseFloat(document.getElementById(id).value);
    return isNaN(valor) ? 0 : valor;
}

// Combina dos campos (horas + minutos) en un total de horas decimales.
function leerTiempo(horasId, minutosId) {
    return leerNumero(horasId) + leerNumero(minutosId) / 60;
}

// Devuelve un texto legible como "2 h 30 min" desde los campos horas+minutos.
function textoTiempo(horasId, minutosId) {
    const h = leerNumero(horasId);
    const m = leerNumero(minutosId);
    if (h === 0 && m === 0) return '0 min';
    if (m === 0) return fmt(h, 0) + ' h';
    if (h === 0) return fmt(m, 0) + ' min';
    return fmt(h, 0) + ' h ' + fmt(m, 0) + ' min';
}

// Muestra un aviso breve ("toast") en lugar de un alert() intrusive.
function mostrarToast(mensaje) {
    const previo = document.getElementById('toast');
    if (previo) previo.remove();

    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = mensaje;
    document.body.appendChild(toast);

    setTimeout(function () {
        toast.classList.add('toast--salir');
        setTimeout(function () { toast.remove(); }, 350);
    }, 2200);
}

// Copia al portapapeles con respaldo para navegadores sin Clipboard API.
function copiarTexto(texto, mensaje) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto)
            .then(function () { mostrarToast(mensaje); })
            .catch(function () { copiarRespaldo(texto, mensaje); });
    } else {
        copiarRespaldo(texto, mensaje);
    }
}

function copiarRespaldo(texto, mensaje) {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();

    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (e) {
        ok = false;
    }
    area.remove();
    mostrarToast(ok ? mensaje : 'No se pudo copiar. Selecciona el texto manualmente.');
}

/* ============================================================
   Apartado: COMERCIANTE
   ============================================================ */

/* 1. Simulador de cuotas y financiación
   Total financiado = monto * (1 + recargo/100)
   Cuota = total financiado / cantidad de cuotas
   Diferencia = total financiado - monto base                */
function calcularCuotas(evento) {
    evento.preventDefault();

    const monto = leerNumero('inputMonta');
    const cuotas = parseInt(document.getElementById('inputCuotas').value, 10) || 3;
    const recargo = leerNumero('inputRecargo');

    const totalFinanciado = monto * (1 + recargo / 100);
    const cuota = totalFinanciado / cuotas;
    const diferencia = totalFinanciado - monto;

    document.getElementById('valCuota').textContent = '$' + fmt(cuota);
    document.getElementById('valTotal').textContent = '$' + fmt(totalFinanciado);
    document.getElementById('valDiferencia').textContent = '$' + fmt(diferencia);
}

function copiarWhatsAppCuotas() {
    const monto = leerNumero('inputMonta');
    const cuotas = document.getElementById('inputCuotas').value;
    const recargo = leerNumero('inputRecargo');

    const totalFinanciado = monto * (1 + recargo / 100);
    const cuota = totalFinanciado / cuotas;
    const diferencia = totalFinanciado - monto;

    const texto = [
        'SIMULADOR DE CUOTAS',
        'Monto base: $' + fmt(monto),
        'Cuotas: ' + cuotas,
        'Recargo: ' + fmt(recargo) + '%',
        '──────────────',
        'Cuota: $' + fmt(cuota),
        'Total financiado: $' + fmt(totalFinanciado),
        'Diferencia: $' + fmt(diferencia)
    ].join('\n');

    copiarTexto(texto, 'Desglose copiado para WhatsApp');
}

/* 2. Descuentos y medios de pago
   Contado = precio * (1 - descuento/100)
   Tarjeta = precio * (1 + recargo/100)                        */
function calcularPagos(evento) {
    evento.preventDefault();

    const precioLista = leerNumero('inputLista');
    const descuento = leerNumero('inputDescuento');
    const recargoTarjeta = leerNumero('inputRecargoTarjeta');

    const pagoContado = precioLista * (1 - descuento / 100);
    const pagoTarjeta = precioLista * (1 + recargoTarjeta / 100);
    const ahorroContado = precioLista - pagoContado;
    const recargoValor = precioLista * (recargoTarjeta / 100);

    document.getElementById('valContado').textContent = '$' + fmt(pagoContado);
    document.getElementById('valTarjeta').textContent = '$' + fmt(pagoTarjeta);
    document.getElementById('valAhorro').textContent =
        ahorroContado > 0 ? '(ahorrás $' + fmt(ahorroContado) + ')' : '';
    document.getElementById('valRecargo').textContent =
        recargoValor > 0 ? '(+recargo $' + fmt(recargoValor) + ')' : '';
}

function copiarWhatsAppPagos() {
    const precioLista = leerNumero('inputLista');
    const descuento = leerNumero('inputDescuento');
    const recargoTarjeta = leerNumero('inputRecargoTarjeta');

    const pagoContado = precioLista * (1 - descuento / 100);
    const pagoTarjeta = precioLista * (1 + recargoTarjeta / 100);
    const ahorroContado = precioLista - pagoContado;
    const recargoValor = precioLista * (recargoTarjeta / 100);

    const texto = [
        'MEDIOS DE PAGO',
        'Precio de lista: $' + fmt(precioLista),
        '──────────────',
        'Efectivo/Transferencia: $' + fmt(pagoContado) +
            (ahorroContado > 0 ? ' (ahorro $' + fmt(ahorroContado) + ')' : ''),
        'Tarjeta/Financiación: $' + fmt(pagoTarjeta) +
            (recargoValor > 0 ? ' (recargo $' + fmt(recargoValor) + ')' : '')
    ].join('\n');

    copiarTexto(texto, 'Comparativa copiada para WhatsApp');
}

/* 3. Conversión de divisas (criterios: ARS↔USD por MEP;
   EUR/MXN→USD por la misma aproximación del código original;
   combinaciones no contempladas muestran el monto sin convertir) */
function calcularDivisas(evento) {
    evento.preventDefault();

    const monto = leerNumero('inputMonto');
    const monedaOrig = document.getElementById('monedaOrig').value;
    const monedaDest = document.getElementById('monedaDest').value;
    const cotizacion = leerNumero('cotizacion') || 2000;
    const aviso = document.getElementById('avisoDivisas');

    let resultado;
    if (monedaOrig === 'ARS' && monedaDest === 'USD') {
        resultado = monto / cotizacion;
        aviso.textContent = '';
    } else if (monedaOrig === 'USD' && monedaDest === 'ARS') {
        resultado = monto * cotizacion;
        aviso.textContent = '';
    } else if (monedaOrig === 'EUR' && monedaDest === 'USD') {
        resultado = monto * (2100 / cotizacion);
        aviso.textContent = '';
    } else if (monedaOrig === 'MXN' && monedaDest === 'USD') {
        resultado = monto * (2100 / cotizacion);
        aviso.textContent = '';
    } else {
        resultado = monto;
        aviso.textContent = 'Combinación no contemplada: monto sin convertir.';
    }

    document.getElementById('valResultado').textContent = fmt(resultado, 2) + ' ' + monedaDest;
}

function copiarWhatsAppDivisas() {
    const monto = leerNumero('inputMonto');
    const monedaOrig = document.getElementById('monedaOrig').value;
    const monedaDest = document.getElementById('monedaDest').value;
    const cotizacion = leerNumero('cotizacion') || 2000;

    let resultado;
    if (monedaOrig === 'ARS' && monedaDest === 'USD') resultado = monto / cotizacion;
    else if (monedaOrig === 'USD' && monedaDest === 'ARS') resultado = monto * cotizacion;
    else if (monedaOrig === 'EUR' && monedaDest === 'USD') resultado = monto * (2100 / cotizacion);
    else if (monedaOrig === 'MXN' && monedaDest === 'USD') resultado = monto * (2100 / cotizacion);
    else resultado = monto;

    const texto = [
        'CONVERSIÓN DE DIVISAS',
        'Origen: ' + monedaOrig + ' — $' + fmt(monto),
        'Destino: ' + monedaDest,
        'Cotización MEP: ' + fmt(cotizacion),
        '──────────────',
        'Resultado: ' + fmt(resultado, 2) + ' ' + monedaDest
    ].join('\n');

    copiarTexto(texto, 'Conversión copiada para WhatsApp');
}

/* ============================================================
   Apartado: EMPRENDEDOR
   ============================================================ */

/* 4. Precio de venta y margen
   Precio con margen = costo * (1 + margen/100)
   Precio final = precio con margen * (1 + impuestos/100)
   Ganancia neta = precio final - costo base                   */
function calcularPrecio(evento) {
    evento.preventDefault();

    const costo = leerNumero('inputCosto');
    const margen = leerNumero('inputMargen');
    const impuestos = leerNumero('inputImpuestos');

    const precioConMargen = costo * (1 + margen / 100);
    const precioFinal = precioConMargen * (1 + impuestos / 100);
    const gananciaNeta = precioFinal - costo;

    document.getElementById('valPrecio').textContent = '$' + fmt(precioFinal);
    document.getElementById('valGanancia').textContent = '$' + fmt(gananciaNeta);
}

function copiarWhatsAppPrecio() {
    const costo = leerNumero('inputCosto');
    const margen = leerNumero('inputMargen');
    const impuestos = leerNumero('inputImpuestos');

    const precioConMargen = costo * (1 + margen / 100);
    const precioFinal = precioConMargen * (1 + impuestos / 100);
    const gananciaNeta = precioFinal - costo;

    const texto = [
        'PRECIO Y MARGEN',
        'Costo base: $' + fmt(costo),
        'Margen deseado: ' + fmt(margen) + '%',
        'Impuestos/comisiones: ' + fmt(impuestos) + '%',
        '──────────────',
        'Precio sugerido: $' + fmt(precioFinal),
        'Ganancia neta: $' + fmt(gananciaNeta)
    ].join('\n');

    copiarTexto(texto, 'Precio y margen copiados para WhatsApp');
}

/* 5. Impresión 3D y resina
   Costo material = cantidad * (costo/1000) * (1 + merma/100)
   Costo máquina  = horas * costo/hora
   Posprocesado   = horas * $10/hora (promedio del criterio original)
   Costo total    = suma de rubros + extras
   Precio sugerido = costo total * (1 + margen/100)            */
function calcularImpresion(evento) {
    evento.preventDefault();

    const cantidad = leerNumero('inputMaterial');
    const costoUnitario = leerNumero('inputCostoMaterial');
    const merma = leerNumero('inputMerma');
    const horas = leerTiempo('inputHoras', 'inputMinutos');
    const costoHora = leerNumero('inputCostoHora');
    const posprocesado = leerTiempo('inputPosHoras', 'inputPosMinutos');
    const extras = leerNumero('inputExtras');
    const margenProducto = leerNumero('inputProducto');

    const costoMaterial = cantidad * (costoUnitario / 1000) * (1 + merma / 100);
    const costoMachina = horas * costoHora;
    const costoPosprocesado = posprocesado * 10;
    const costoTotal = costoMaterial + costoMachina + costoPosprocesado + extras;
    const precioSugerido = costoTotal * (1 + margenProducto / 100);

    document.getElementById('valImpresion').textContent = '$' + fmt(precioSugerido);
    document.getElementById('valCostoTotal').textContent = '$' + fmt(costoTotal);
}

function copiarWhatsAppImpresion() {
    const tipo = document.getElementById('tipoMaterial')
        .options[document.getElementById('tipoMaterial').selectedIndex].text;

    const cantidad = leerNumero('inputMaterial');
    const costoUnitario = leerNumero('inputCostoMaterial');
    const merma = leerNumero('inputMerma');
    const horas = leerTiempo('inputHoras', 'inputMinutos');
    const costoHora = leerNumero('inputCostoHora');
    const posprocesado = leerTiempo('inputPosHoras', 'inputPosMinutos');
    const extras = leerNumero('inputExtras');
    const margenProducto = leerNumero('inputProducto');

    const costoMaterial = cantidad * (costoUnitario / 1000) * (1 + merma / 100);
    const costoMachina = horas * costoHora;
    const costoPosprocesado = posprocesado * 10;
    const costoTotal = costoMaterial + costoMachina + costoPosprocesado + extras;
    const precioSugerido = costoTotal * (1 + margenProducto / 100);
    const gananciaNeta = precioSugerido - costoTotal;

    const texto = [
        'PRESUPUESTO IMPRESIÓN 3D',
        'Material: ' + tipo + ' · ' + fmt(cantidad) + ' g/ml',
        '──────────────',
        'Material: $' + fmt(costoMaterial),
        'Máquina (' + textoTiempo('inputHoras', 'inputMinutos') + '): $' + fmt(costoMachina),
        'Posprocesado (' + textoTiempo('inputPosHoras', 'inputPosMinutos') + '): $' + fmt(costoPosprocesado),
        'Extras: $' + fmt(extras),
        '──────────────',
        'Costo total: $' + fmt(costoTotal),
        'Precio sugerido (margen ' + fmt(margenProducto) + '%): $' + fmt(precioSugerido),
        'Ganancia neta: $' + fmt(gananciaNeta)
    ].join('\n');

    copiarTexto(texto, 'Presupuesto copiado para WhatsApp');
}

/* ---------- Navegación entre apartados ---------- */
function showSection(sectionId) {
    document.querySelectorAll('.nav-item').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.dataset.section === sectionId);
    });
    document.querySelectorAll('section').forEach(function (sec) {
        sec.style.display = sec.id === sectionId ? 'block' : 'none';
    });
}
const amountRange = document.querySelector("#monto-range");
const amountDisplay = document.querySelector("#amount-display");
const simMonto = document.querySelector("#sim-monto");
const simPlazo = document.querySelector("#sim-plazo");
const simTasa = document.querySelector("#sim-tasa");

const cuotaDisplay = document.querySelector("#cuota-display");
const totalDisplay = document.querySelector("#total-display");
const interesDisplay = document.querySelector("#interes-display");
const temDisplay = document.querySelector("#tem-display");
const itfDisplay = document.querySelector("#itf-display");
const distributionChart = document.querySelector("#distribution-chart");

const reqMonto = document.querySelector("#req-monto");
const reqPlazo = document.querySelector("#req-plazo");
const reqTasa = document.querySelector("#req-tasa");
const reqCuota = document.querySelector("#req-cuota");
const reqUserId = document.querySelector("#req-user-id");
const listUserId = document.querySelector("#list-user-id");
const detailUserId = document.querySelector("#detail-user-id");

const endpointEl = document.querySelector("#metric-endpoint");
const statusEl = document.querySelector("#metric-status");
const requestPreviewEl = document.querySelector("#request-preview");
const responsePreviewEl = document.querySelector("#response-preview");
const summaryGridEl = document.querySelector("#summary-grid");
const solicitudesListEl = document.querySelector("#solicitudes-list");

let lastSimulation = null;

function formatCurrency(value) {
    return new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN",
        minimumFractionDigits: 2,
    }).format(Number(value || 0));
}

function formatCompactCurrency(value) {
    return `S/ ${Number(value || 0).toLocaleString("es-PE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    })}`;
}

function parseForm(form) {
    const data = Object.fromEntries(new FormData(form).entries());

    for (const [key, value] of Object.entries(data)) {
        if (value === "") {
            continue;
        }

        if (["monto", "tasa_anual", "ingresos_mensuales"].includes(key)) {
            data[key] = Number(value);
        }

        if (["plazo_meses"].includes(key)) {
            data[key] = Number.parseInt(value, 10);
        }
    }

    return data;
}

function setSummaryCards(payload) {
    summaryGridEl.innerHTML = "";
    const data = payload?.data ?? payload;

    if (!data || typeof data !== "object") {
        summaryGridEl.innerHTML = '<p class="empty-state">No hay datos estructurados para resumir.</p>';
        return;
    }

    const entries = Array.isArray(data)
        ? [["elementos", data.length]]
        : Object.entries(data).slice(0, 6);

    for (const [key, value] of entries) {
        const card = document.createElement("article");
        card.className = "summary-card";
        card.innerHTML = `
            <span>${key}</span>
            <strong>${formatSummaryValue(value)}</strong>
        `;
        summaryGridEl.appendChild(card);
    }
}

function formatSummaryValue(value) {
    if (value === null || value === undefined) {
        return "N/A";
    }

    if (typeof value === "number") {
        return Number.isInteger(value) ? String(value) : value.toFixed(2);
    }

    if (typeof value === "object") {
        return Array.isArray(value) ? `${value.length} elementos` : "Objeto JSON";
    }

    return String(value);
}

function updateSimulationCard(data) {
    if (!data) {
        return;
    }

    const interes = data.total_intereses ?? data.total_interes ?? 0;
    const total = data.total_pagar ?? 0;
    const capitalPct = total > 0 ? (data.monto / total) * 100 : 100;
    const interestPct = Math.max(0, 100 - capitalPct);

    cuotaDisplay.textContent = formatCurrency(data.cuota_mensual);
    totalDisplay.textContent = formatCurrency(total);
    interesDisplay.textContent = formatCurrency(interes);
    temDisplay.textContent = data.tem_pct ? `${Number(data.tem_pct).toFixed(4)}%` : "—";
    itfDisplay.textContent = data.itf !== undefined ? formatCurrency(data.itf) : "—";
    distributionChart.style.background = `conic-gradient(var(--capital) 0 ${capitalPct}%, var(--interest) ${capitalPct}% 100%)`;

    reqMonto.value = data.monto;
    reqPlazo.value = data.plazo_meses;
    reqTasa.value = data.tasa_anual;
    reqCuota.value = Number(data.cuota_mensual || 0).toFixed(2);
}

function renderSolicitudes(items) {
    solicitudesListEl.innerHTML = "";

    if (!Array.isArray(items) || !items.length) {
        solicitudesListEl.className = "requests-list empty-list";
        solicitudesListEl.textContent = "No hay solicitudes para este usuario.";
        return;
    }

    solicitudesListEl.className = "requests-list";

    for (const item of items) {
        const card = document.createElement("article");
        card.className = "request-item";
        card.innerHTML = `
            <div class="request-item-head">
                <div>
                    <h3>${item.proposito || "Solicitud"} </h3>
                    <small>${item.id || "Sin ID"}</small>
                </div>
                <span class="request-pill">${item.estado || "pendiente"}</span>
            </div>
            <div class="request-meta">
                <div>
                    <span>Monto</span>
                    <strong>${formatCurrency(item.monto)}</strong>
                </div>
                <div>
                    <span>Plazo</span>
                    <strong>${item.plazo_meses || "—"} meses</strong>
                </div>
                <div>
                    <span>Cuota</span>
                    <strong>${formatCurrency(item.cuota_mensual)}</strong>
                </div>
            </div>
        `;
        solicitudesListEl.appendChild(card);
    }
}

async function runRequest({ method, url, body }) {
    endpointEl.textContent = `${method} ${url}`;
    requestPreviewEl.textContent = JSON.stringify(body ?? {}, null, 2);
    responsePreviewEl.textContent = "Cargando...";
    statusEl.textContent = "Procesando";
    statusEl.className = "";

    try {
        const response = await fetch(url, {
            method,
            headers: body ? { "Content-Type": "application/json" } : {},
            body: body ? JSON.stringify(body) : undefined,
        });

        const text = await response.text();
        let payload = {};

        try {
            payload = text ? JSON.parse(text) : {};
        } catch {
            payload = { raw: text };
        }

        responsePreviewEl.textContent = JSON.stringify(payload, null, 2);
        statusEl.textContent = `${response.status} ${response.ok ? "OK" : "Error"}`;
        statusEl.className = response.ok ? "status-ok" : "status-error";
        setSummaryCards(payload);
        return payload;
    } catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido";
        const payload = { error: message };
        responsePreviewEl.textContent = JSON.stringify(payload, null, 2);
        statusEl.textContent = "Fallo de red";
        statusEl.className = "status-error";
        setSummaryCards(payload);
        return payload;
    }
}

function syncUserFields() {
    const value = reqUserId.value.trim();
    if (value) {
        listUserId.value = value;
        detailUserId.value = value;
    }
}

function updateAmountView() {
    const value = Number(amountRange.value);
    amountDisplay.textContent = formatCompactCurrency(value);
    simMonto.value = value;
    reqMonto.value = value;
}

async function simulateCurrentValues() {
    const body = {
        monto: Number(simMonto.value),
        plazo_meses: Number(simPlazo.value),
        tasa_anual: Number(simTasa.value),
    };

    const payload = await runRequest({
        method: "POST",
        url: "/api/prestamos/simular",
        body,
    });

    if (payload?.data) {
        lastSimulation = payload.data;
        updateSimulationCard(payload.data);
    }
}

document.querySelector("#simular-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    await simulateCurrentValues();
});

document.querySelector("#solicitar-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    syncUserFields();
    const body = parseForm(event.currentTarget);
    const payload = await runRequest({
        method: "POST",
        url: "/api/prestamos/solicitar",
        body,
    });

    if (body.user_id) {
        listUserId.value = body.user_id;
        detailUserId.value = body.user_id;
    }

    if (payload?.success && body.user_id) {
        document.querySelector("#listar-btn").click();
    }
});

document.querySelector("#listar-btn").addEventListener("click", async () => {
    const userId = listUserId.value.trim();
    if (!userId) {
        solicitudesListEl.className = "requests-list empty-list";
        solicitudesListEl.textContent = "Ingresa un UUID para listar solicitudes.";
        return;
    }

    const payload = await runRequest({
        method: "GET",
        url: `/api/prestamos/solicitudes/${userId}`,
    });

    renderSolicitudes(payload?.data ?? []);
});

document.querySelector("#detalle-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = parseForm(event.currentTarget);
    await runRequest({
        method: "GET",
        url: `/api/prestamos/solicitudes/${body.user_id}/${body.solicitud_id}`,
    });
});

document.querySelector("#cancelar-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = parseForm(event.currentTarget);
    const payload = await runRequest({
        method: "DELETE",
        url: `/api/prestamos/solicitudes/${body.solicitud_id}`,
    });

    if (payload && listUserId.value.trim()) {
        document.querySelector("#listar-btn").click();
    }
});

document.querySelector("#copy-amortization").addEventListener("click", async () => {
    const data = lastSimulation;

    if (!data) {
        responsePreviewEl.textContent = "Primero genera una simulación para armar una tabla estimada.";
        return;
    }

    const rows = [];
    const saldoInicial = Number(data.monto);
    const cuota = Number(data.cuota_mensual);
    const tasaMensual = Number(data.tem_pct || 0) / 100;
    let saldo = saldoInicial;

    for (let i = 1; i <= Number(data.plazo_meses); i += 1) {
        const interes = saldo * tasaMensual;
        const capital = cuota - interes;
        saldo = Math.max(0, saldo - capital);
        rows.push({
            cuota: i,
            capital: capital.toFixed(2),
            interes: interes.toFixed(2),
            saldo: saldo.toFixed(2),
        });
    }

    const table = rows
        .map((row) => `${row.cuota}\t${row.capital}\t${row.interes}\t${row.saldo}`)
        .join("\n");

    await navigator.clipboard.writeText(`N\tCapital\tInteres\tSaldo\n${table}`);
    responsePreviewEl.textContent = "Tabla de amortización copiada al portapapeles.";
});

amountRange.addEventListener("input", updateAmountView);
simPlazo.addEventListener("change", () => {
    reqPlazo.value = simPlazo.value;
});
simTasa.addEventListener("change", () => {
    reqTasa.value = simTasa.value;
});
reqUserId.addEventListener("input", syncUserFields);

updateAmountView();
simulateCurrentValues();

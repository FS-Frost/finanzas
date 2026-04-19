<script lang="ts">
    import { appState, type Expense, type Motif } from "../../state.svelte";
    import { formatCLP, getTodayStr, isToday, isThisWeek, isThisMonth, isThisYear, parseDate, isYesterday, isLastWeek, isLastMonth, isLastYear } from "../../utils";
    import type { Data, Layout, Config } from "plotly.js";

    let amount = $state<number | null>(null);
    let motifId = $state<string>("");
    let inputDate = $state<string>(getTodayInputStr());
    let files = $state<FileList | null>(null);
    let filter = $state<"hoy" | "semana" | "mes" | "año">("mes");
    let motifSearch = $state("");
    let currentView = $state<"list" | "form" | "motifs">("list");
    let currentChart = $state<"pie" | "line">("pie");

    let pieChartDiv = $state<HTMLElement>();
    let lineChartDiv = $state<HTMLElement>();

    const filteredMotifs = $derived(appState.motifs.filter((m) => m.name.toLowerCase().includes(motifSearch.toLowerCase())));

    const filteredExpenses = $derived(
        appState.expenses.filter((e) => {
            if (filter === "hoy") return isToday(e.date);
            if (filter === "semana") return isThisWeek(e.date);
            if (filter === "mes") return isThisMonth(e.date);
            if (filter === "año") return isThisYear(e.date);
            return true;
        }),
    );

    const pastExpenses = $derived(
        appState.expenses.filter((e) => {
            if (filter === "hoy") return isYesterday(e.date);
            if (filter === "semana") return isLastWeek(e.date);
            if (filter === "mes") return isLastMonth(e.date);
            if (filter === "año") return isLastYear(e.date);
            return false;
        }),
    );

    const total = $derived(filteredExpenses.reduce((sum, e) => sum + e.amount, 0));

    const totalLabel = $derived(
        {
            hoy: "de hoy",
            semana: "semanal",
            mes: "mensual",
            año: "anual",
        }[filter],
    );

    // Lógica de los gráficos
    $effect(() => {
        if (currentView === "list" && (filteredExpenses.length > 0 || pastExpenses.length > 0)) {
            // 1. Pie Chart
            if (currentChart === "pie" && pieChartDiv && filteredExpenses.length > 0) {
                const dataByMotif: Record<string, number> = {};
                filteredExpenses.forEach((e) => {
                    const name = getMotifName(e.motifId);
                    dataByMotif[name] = (dataByMotif[name] || 0) + e.amount;
                });

                const data: Data[] = [
                    {
                        values: Object.values(dataByMotif),
                        labels: Object.keys(dataByMotif),
                        type: "pie",
                        hole: 0.4,
                        marker: { colors: ["#00d1b2", "#3273dc", "#ffdd57", "#ff3860", "#209cee", "#7957d5"] },
                    },
                ];

                const layout: Partial<Layout> = {
                    title: { text: "Distribución por motivo" },
                    height: 400,
                    margin: { t: 40, b: 20, l: 20, r: 20 },
                    showlegend: true,
                    legend: { orientation: "h", y: -0.2 },
                };

                const config: Partial<Config> = { responsive: true, displayModeBar: false };

                window.Plotly.newPlot(pieChartDiv, data, layout, config);
            }

            // 2. Line Chart con Comparación
            if (currentChart === "line" && lineChartDiv) {
                const currentData: Record<number, number> = {};
                const pastData: Record<number, number> = {};

                let xAxisLabels: string[] = [];
                let currentY: number[] = [];
                let pastY: number[] = [];
                let pastLabel = "";

                if (filter === "semana") {
                    xAxisLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
                    pastLabel = "Semana pasada";
                    const getDayIdx = (d: string) => {
                        const day = parseDate(d).getDay();
                        return day === 0 ? 6 : day - 1;
                    };
                    filteredExpenses.forEach((e) => {
                        const idx = getDayIdx(e.date);
                        currentData[idx] = (currentData[idx] || 0) + e.amount;
                    });
                    pastExpenses.forEach((e) => {
                        const idx = getDayIdx(e.date);
                        pastData[idx] = (pastData[idx] || 0) + e.amount;
                    });
                    currentY = xAxisLabels.map((_, i) => currentData[i] || 0);
                    pastY = xAxisLabels.map((_, i) => pastData[i] || 0);
                } else if (filter === "mes") {
                    xAxisLabels = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
                    pastLabel = "Mes pasado";
                    filteredExpenses.forEach((e) => {
                        const day = parseDate(e.date).getDate();
                        currentData[day] = (currentData[day] || 0) + e.amount;
                    });
                    pastExpenses.forEach((e) => {
                        const day = parseDate(e.date).getDate();
                        pastData[day] = (pastData[day] || 0) + e.amount;
                    });
                    currentY = xAxisLabels.map((_, i) => currentData[i + 1] || 0);
                    pastY = xAxisLabels.map((_, i) => pastData[i + 1] || 0);
                } else if (filter === "año") {
                    xAxisLabels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
                    pastLabel = "Año pasado";
                    filteredExpenses.forEach((e) => {
                        const month = parseDate(e.date).getMonth();
                        currentData[month] = (currentData[month] || 0) + e.amount;
                    });
                    pastExpenses.forEach((e) => {
                        const month = parseDate(e.date).getMonth();
                        pastData[month] = (pastData[month] || 0) + e.amount;
                    });
                    currentY = xAxisLabels.map((_, i) => currentData[i] || 0);
                    pastY = xAxisLabels.map((_, i) => pastData[i] || 0);
                } else {
                    // hoy
                    xAxisLabels = ["Ayer", "Hoy"];
                    pastLabel = "Día anterior";
                    const todaySum = filteredExpenses.reduce((s, e) => s + e.amount, 0);
                    const yesterdaySum = pastExpenses.reduce((s, e) => s + e.amount, 0);
                    currentY = [0, todaySum];
                    pastY = [yesterdaySum, 0];
                }

                const traces: Data[] = [
                    {
                        x: xAxisLabels,
                        y: currentY,
                        name: "Actual",
                        type: "scatter",
                        mode: "lines+markers",
                        line: { color: "#3273dc", width: 3 },
                        fill: "tozeroy",
                        fillcolor: "rgba(50, 115, 220, 0.1)",
                    },
                    {
                        x: xAxisLabels,
                        y: pastY,
                        name: pastLabel,
                        type: "scatter",
                        mode: "lines+markers",
                        line: { color: "#b5b5b5", width: 2, dash: "dot" },
                    },
                ];

                const layout: Partial<Layout> = {
                    title: { text: "Comparativa de gastos" },
                    height: 400,
                    margin: { t: 40, b: 40, l: 50, r: 20 },
                    showlegend: true,
                    legend: { orientation: "h", y: -0.2 },
                    xaxis: { tickangle: -45 },
                };

                const config: Partial<Config> = { responsive: true, displayModeBar: false };

                window.Plotly.newPlot(lineChartDiv, traces, layout, config);
            }
        }
    });

    function addExpense() {
        if (!amount || !motifId || !inputDate) return;
        const [y, m, d] = inputDate.split("-");
        const formattedDate = `${d}-${m}-${y}`;
        const newExpense: Expense = {
            id: crypto.randomUUID(),
            amount,
            motifId,
            date: formattedDate,
            attachments: [],
        };
        appState.expenses.push(newExpense);
        amount = null;
        motifId = "";
        inputDate = getTodayInputStr();
        currentView = "list";
    }

    function addMotif() {
        if (!motifSearch) return;
        const newMotif: Motif = {
            id: crypto.randomUUID(),
            name: motifSearch,
        };
        appState.motifs.push(newMotif);
        motifId = newMotif.id;
        motifSearch = "";
        currentView = "form";
    }

    function selectMotif(id: string) {
        motifId = id;
        currentView = "form";
        motifSearch = "";
    }

    function getMotifName(id: string) {
        return appState.motifs.find((m) => m.id === id)?.name || "Desconocido";
    }

    function getTodayInputStr() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
</script>

<svelte:head>
    <title>Finanzas</title>
</svelte:head>

<section class="section">
    <div class="container">
        {#if currentView === "list"}
            <!-- VISTA: LISTADO -->
            <div class="level is-mobile mb-5">
                <div class="level-left">
                    <h1 class="title">Gastos</h1>
                </div>
                <div class="level-right">
                    <button class="button is-primary has-text-white" onclick={() => (currentView = "form")}> Agregar gasto </button>
                </div>
            </div>

            <div class="level mb-4">
                <div class="level-left">
                    <div class="level-item">
                        <h2 class="subtitle">Resumen</h2>
                    </div>
                </div>
                <div class="level-right">
                    <div class="level-item">
                        <div class="buttons has-addons is-centered">
                            <button class="button is-info has-text-white {filter === 'hoy' ? 'is-dark is-selected' : ''}" onclick={() => (filter = "hoy")}> Hoy </button>
                            <button class="button is-info has-text-white {filter === 'semana' ? 'is-dark is-selected' : ''}" onclick={() => (filter = "semana")}> Semanal </button>
                            <button class="button is-info has-text-white {filter === 'mes' ? 'is-dark is-selected' : ''}" onclick={() => (filter = "mes")}> Mensual </button>
                            <button class="button is-info has-text-white {filter === 'año' ? 'is-dark is-selected' : ''}" onclick={() => (filter = "año")}> Anual </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="box has-background-light mb-5">
                <div class="level">
                    <div class="level-item has-text-centered">
                        <div>
                            <p class="heading">Total {totalLabel}</p>
                            <p class="title is-size-4-mobile has-text-success">{formatCLP(total)}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Gráficos con Tabs -->
            {#if filteredExpenses.length > 0 || pastExpenses.length > 0}
                <div class="tabs is-toggle is-fullwidth mb-0">
                    <ul>
                        <li class={currentChart === "pie" ? "is-active" : ""}>
                            <a
                                href="#!"
                                onclick={(e) => {
                                    e.preventDefault();
                                    currentChart = "pie";
                                }}
                            >
                                <span class="icon is-small"><i class="fas fa-chart-pie"></i></span>
                                <span>Distribución</span>
                            </a>
                        </li>
                        <li class={currentChart === "line" ? "is-active" : ""}>
                            <a
                                href="#!"
                                onclick={(e) => {
                                    e.preventDefault();
                                    currentChart = "line";
                                }}
                            >
                                <span class="icon is-small"><i class="fas fa-chart-line"></i></span>
                                <span>Tendencia</span>
                            </a>
                        </li>
                    </ul>
                </div>
                <div class="box p-0 mb-5" style="overflow: hidden; border-top-left-radius: 0; border-top-right-radius: 0;">
                    {#if currentChart === "pie"}
                        {#if filteredExpenses.length > 0}
                            <div bind:this={pieChartDiv}></div>
                        {:else}
                            <div class="p-6 has-text-centered has-text-grey">No hay datos para mostrar en la distribución</div>
                        {/if}
                    {:else}
                        <div bind:this={lineChartDiv}></div>
                    {/if}
                </div>
            {/if}

            <div class="table-container">
                <table class="table is-fullwidth is-striped is-hoverable">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Motivo</th>
                            <th class="has-text-right">Monto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each filteredExpenses as expense}
                            <tr>
                                <td class="is-narrow">{expense.date}</td>
                                <td>{getMotifName(expense.motifId)}</td>
                                <td class="has-text-right">{formatCLP(expense.amount)}</td>
                            </tr>
                        {:else}
                            <tr>
                                <td colspan="3" class="has-text-centered">No hay gastos en este período</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {:else if currentView === "form"}
            <!-- VISTA: FORMULARIO -->
            <div class="level is-mobile mb-5">
                <div class="level-left">
                    <h1 class="title">Nuevo gasto</h1>
                </div>
            </div>

            <div class="box">
                <div class="field">
                    <label class="label" for="amount">Monto (CLP)</label>
                    <div class="control">
                        <input id="amount" class="input" type="number" placeholder="Ej: 12500" bind:value={amount} />
                    </div>
                    {#if amount !== null}
                        <p class="help">{formatCLP(amount)}</p>
                    {/if}
                </div>

                <div class="field">
                    <label class="label" for="motif">Motivo</label>
                    <div class="control">
                        <button class="button is-info is-fullwidth has-text-white" onclick={() => (currentView = "motifs")}>
                            {motifId ? getMotifName(motifId) : "Seleccionar motivo"}
                        </button>
                    </div>
                </div>

                <div class="field">
                    <label class="label" for="date">Fecha</label>
                    <div class="control">
                        <input id="date" class="input" type="date" bind:value={inputDate} />
                    </div>
                </div>

                <div class="field">
                    <label class="label" for="attachments">Adjuntos</label>
                    <div class="control">
                        <input class="input" type="file" multiple bind:files />
                    </div>
                </div>

                <div class="field is-grouped mt-5">
                    <div class="control is-expanded">
                        <button class="button is-primary is-fullwidth has-text-white" onclick={addExpense} disabled={!amount || !motifId || !inputDate}> Registrar gasto </button>
                    </div>
                    <div class="control">
                        <button class="button is-dark has-text-white" onclick={() => (currentView = "list")}> Cancelar </button>
                    </div>
                </div>
            </div>
        {:else if currentView === "motifs"}
            <!-- VISTA: SELECCIONAR MOTIVO -->
            <div class="level is-mobile mb-5">
                <div class="level-left">
                    <h1 class="title">Seleccionar motivo</h1>
                </div>
            </div>

            <div class="box">
                <div class="field has-addons mb-5">
                    <div class="control is-expanded">
                        <input id="motif-search" class="input" type="text" placeholder="Filtrar o crear motivo..." bind:value={motifSearch} />
                    </div>
                    <div class="control">
                        <button class="button is-success has-text-white" onclick={addMotif} disabled={!motifSearch}> + Crear nuevo </button>
                    </div>
                </div>

                <h2 class="subtitle is-6">Resultados:</h2>
                <div class="buttons mb-5">
                    {#each filteredMotifs as motif}
                        <button class="button is-light is-fullwidth-mobile" onclick={() => selectMotif(motif.id)}>
                            {motif.name}
                        </button>
                    {:else}
                        <div class="notification is-warning is-light has-text-centered is-fullwidth">
                            No se encontraron coincidencias para "<strong>{motifSearch}</strong>"
                        </div>
                    {/each}
                </div>

                <div class="field mt-5">
                    <div class="control">
                        <button class="button is-dark is-fullwidth has-text-white" onclick={() => (currentView = "form")}> Volver al formulario </button>
                    </div>
                </div>
            </div>
        {/if}
    </div>
</section>

<style>
    .is-selected {
        font-weight: bold;
    }
</style>

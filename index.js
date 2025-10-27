// ======= Código reescrito y estructurado =======
const INITIAL_DATA = [
    { country: 'Perú', year: 2018, credits: 120 }, { country: 'Perú', year: 2019, credits: 140 }, { country: 'Perú', year: 2020, credits: 98 }, { country: 'Perú', year: 2021, credits: 155 }, { country: 'Perú', year: 2022, credits: 162 }, { country: 'Perú', year: 2023, credits: 170 }, { country: 'Perú', year: 2024, credits: 168 },
    { country: 'Ecuador', year: 2018, credits: 90 }, { country: 'Ecuador', year: 2019, credits: 105 }, { country: 'Ecuador', year: 2020, credits: 111 }, { country: 'Ecuador', year: 2021, credits: 130 }, { country: 'Ecuador', year: 2022, credits: 138 }, { country: 'Ecuador', year: 2023, credits: 150 }, { country: 'Ecuador', year: 2024, credits: 149 },
    { country: 'Colombia', year: 2018, credits: 200 }, { country: 'Colombia', year: 2019, credits: 215 }, { country: 'Colombia', year: 2020, credits: 180 }, { country: 'Colombia', year: 2021, credits: 220 }, { country: 'Colombia', year: 2022, credits: 240 }, { country: 'Colombia', year: 2023, credits: 260 }, { country: 'Colombia', year: 2024, credits: 255 },
    { country: 'Chile', year: 2018, credits: 150 }, { country: 'Chile', year: 2019, credits: 160 }, { country: 'Chile', year: 2020, credits: 145 }, { country: 'Chile', year: 2021, credits: 170 }, { country: 'Chile', year: 2022, credits: 176 }, { country: 'Chile', year: 2023, credits: 181 }, { country: 'Chile', year: 2024, credits: 188 },
];


const unique = (arr) => [...new Set(arr)];
const fmt = (n) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(n);

class DataStore {
    constructor(data = []) {
        this.data = Array.isArray(data) ? data.slice() : [];
    }
    setData(arr) {
        this.data = Array.isArray(arr) ? arr.slice() : [];
    }
    getCountries() {
        return unique(this.data.map(d => d.country)).sort();
    }
    getYears() {
        return unique(this.data.map(d => d.year)).sort((a, b) => a - b);
    }
    filter(country, year) {
        return this.data.filter(d => (!country || d.country === country) && (!year || d.year == year));
    }
}

class Stats {
    static calc(values) {
        if (!values || values.length === 0) return null;
        const max = Math.max(...values);
        const min = Math.min(...values);
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = typeof ss !== 'undefined' ? ss.mean(values) : (sum / values.length);
        const variance = typeof ss !== 'undefined' ? ss.variance(values) : values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;
        const std = Math.sqrt(variance);
        let mode = '–';
        try { if (typeof ss !== 'undefined') mode = ss.mode(values); } catch (e) { mode = '–'; }
        return { max, min, sum, mean, mode, variance, std };
    }
}

class ChartManager {
    constructor() {
        this.histChart = null;
        this.scatterChart = null;
        this.cmpScatter = null;
        this.cmpHist = null;
    }
    bin(values, bins = 7) {
        if (!values || values.length === 0) return { labels: [], counts: [] };
        const min = Math.min(...values), max = Math.max(...values);
        const width = (max - min) / bins || 1;
        const edges = Array.from({ length: bins }, (_, i) => min + i * width);
        const counts = new Array(bins).fill(0);
        for (const v of values) {
            let idx = Math.floor((v - min) / width);
            if (idx >= bins) idx = bins - 1;
            if (idx < 0) idx = 0;
            counts[idx]++;
        }
        const labels = edges.map((e) => `${fmt(e)} - ${fmt(e + width)}`);
        return { labels, counts };
    }
    drawHistogram(values, title = '') {
        const { labels, counts } = this.bin(values, 7);
        const data = { labels, datasets: [{ label: `Frecuencia (${title || 'Todos'})`, data: counts, borderWidth: 1 }] };
        const cfg = { type: 'bar', data, options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { autoSkip: false } } } } };
        if (this.histChart) { this.histChart.destroy(); }
        const ctx = document.getElementById('histChart').getContext('2d');
        this.histChart = new Chart(ctx, cfg);
    }
    drawScatter(rows, title = '') {
        const values = rows.map(r => r.credits);
        const years = rows.map(r => r.year);
        const stats = Stats.calc(values) || {};
        const datasets = [{ label: title || 'Datos', data: rows.map(r => ({ x: r.year, y: r.credits })), pointRadius: 4 }];
        if (values.length) {
            const minIdx = values.indexOf(stats.min);
            const maxIdx = values.indexOf(stats.max);
            if (minIdx !== -1) datasets.push({ label: 'Mínimo', data: [{ x: years[minIdx], y: values[minIdx] }], pointRadius: 6, pointStyle: 'triangle' });
            if (maxIdx !== -1) datasets.push({ label: 'Máximo', data: [{ x: years[maxIdx], y: values[maxIdx] }], pointRadius: 6, pointStyle: 'rectRot' });
        }
        const cfg = { type: 'scatter', data: { datasets }, options: { responsive: true, scales: { x: { type: 'linear', title: { display: true, text: 'Año' }, ticks: { precision: 0 } }, y: { title: { display: true, text: 'Créditos' } } } } };
        if (this.scatterChart) { this.scatterChart.destroy(); }
        const ctx = document.getElementById('scatterChart').getContext('2d');
        this.scatterChart = new Chart(ctx, cfg);
    }
    drawComparison(type, aSet, bSet, aLabel, bLabel) {
        if (!aSet || !bSet || aLabel === bLabel) {
            if (this.cmpScatter) { this.cmpScatter.destroy(); this.cmpScatter = null; }
            if (this.cmpHist) { this.cmpHist.destroy(); this.cmpHist = null; }
            return;
        }
        const labelX = type === 'countries' ? 'Año' : 'País (índice)';
        const scatterData = {
            datasets: [
                { label: `${aLabel}`, data: aSet.map(d => ({ x: type === 'countries' ? d.year : d.x, y: d.credits })), pointRadius: 3 },
                { label: `${bLabel}`, data: bSet.map(d => ({ x: type === 'countries' ? d.year : d.x, y: d.credits })), pointRadius: 3 }
            ]
        };
        const scatterCfg = { type: 'scatter', data: scatterData, options: { responsive: true, scales: { x: { type: 'linear', title: { display: true, text: labelX }, ticks: { precision: 0 } }, y: { title: { display: true, text: 'Créditos' } } } } };
        if (this.cmpScatter) { this.cmpScatter.destroy(); }
        this.cmpScatter = new Chart(document.getElementById('cmpScatter'), scatterCfg);

        const valsA = aSet.map(d => d.credits);
        const valsB = bSet.map(d => d.credits);
        const bA = this.bin(valsA, 6); const bB = this.bin(valsB, 6);
        const labels = bA.labels.length >= bB.labels.length ? bA.labels : bB.labels;
        const histData = { labels, datasets: [{ label: aLabel, data: bA.counts, borderWidth: 1 }, { label: bLabel, data: bB.counts, borderWidth: 1 }] };
        const histCfg = { type: 'bar', data: histData, options: { responsive: true, scales: { x: { ticks: { autoSkip: false } } } } };
        if (this.cmpHist) this.cmpHist.destroy();
        this.cmpHist = new Chart(document.getElementById('cmpHist'), histCfg);
    }
}

class App {
    constructor(initialData = []) {
        this.store = new DataStore(initialData);
        this.charts = new ChartManager();
    }


    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    initializeApp() {
        const r = this.getRefs();                  // ✅ antes: this.refs()
        if (!r.countrySearch || !r.yearSelect || !r.cmpA || !r.cmpB) {
            console.error('No se pudieron encontrar todos los elementos necesarios');
            return;
        }
        this.bindEvents(r);
        this.updateDatalists();
        this.refreshCompareSelectors();
        this.drawCountryCharts('', '');
    }

    bindEvents(r) {
        r.countrySearch.addEventListener('input', (e) =>
            this.drawCountryCharts(e.target.value.trim(), r.yearSelect.value)
        );
        r.yearSelect.addEventListener('change', () =>
            this.drawCountryCharts(r.countrySearch.value.trim(), r.yearSelect.value)
        );
        document.querySelectorAll('input[name="cmpType"]')
            .forEach(x => x.addEventListener('change', () => this.refreshCompareSelectors()));
        r.cmpA.addEventListener('change', () => this.drawComparison());
        r.cmpB.addEventListener('change', () => this.drawComparison());
        r.btnExport.addEventListener('click', () => this.exportStatsCSV());
        r.fileInput.addEventListener('change', (e) => this.handleFileChange(e));
    }

    getRefs() {
        const elements = {
            countrySearch: document.getElementById('countrySearch'),
            countryList: document.getElementById('countryList'),
            yearSelect: document.getElementById('yearSelect'),
            cmpA: document.getElementById('cmpA'),
            cmpB: document.getElementById('cmpB'),
            statsPane: document.getElementById('statsPane'),
            titleCountry: document.getElementById('titleCountry'),
            fileInput: document.getElementById('fileInput'),
            btnExport: document.getElementById('btnExport')
        };
        const critical = ['countrySearch', 'yearSelect', 'cmpA', 'cmpB'];
        const missing = critical.filter(id => !elements[id]);
        if (missing.length) console.error('Elementos no encontrados:', missing);
        return elements;
    }
    updateDatalists() {
        const countries = this.store.getCountries();
        const years = this.store.getYears();
        const dl = document.getElementById('countryList');
        dl.innerHTML = countries.map(c => `<option value="${c}"></option>`).join('');
        const yearSelect = document.getElementById('yearSelect');
        yearSelect.innerHTML = `<option value="">Todos</option>` + years.map(y => `<option value="${y}">${y}</option>`).join('');
        this.refreshCompareSelectors();
    }
    refreshCompareSelectors() {
        const type = document.querySelector('input[name="cmpType"]:checked').value;
        const cmpA = document.getElementById('cmpA');
        const cmpB = document.getElementById('cmpB');
        let options = [];
        if (type === 'countries') options = this.store.getCountries(); else options = this.store.getYears();
        cmpA.innerHTML = options.map(o => `<option value="${o}">${o}</option>`).join('');
        cmpB.innerHTML = options.map(o => `<option value="${o}">${o}</option>`).join('');
        if (options.length > 1) { cmpA.value = options[0]; cmpB.value = options[1]; }
        this.drawComparison();
    }
    drawCountryCharts(country, yearFilter) {
        const title = document.getElementById('titleCountry');
        title.textContent = country ? `${country}${yearFilter ? ' — ' + yearFilter : ''}` : '(Selecciona país)';
        const rows = this.store.filter(country, yearFilter);
        const values = rows.map(r => r.credits);
        const stats = Stats.calc(values);
        this.renderStats(stats);
        this.charts.drawHistogram(values, country || 'Todos');
        this.charts.drawScatter(rows, country || 'Todos');
    }
    renderStats(stats) {
        const pane = document.getElementById('statsPane');
        if (!stats) { pane.innerHTML = '<em>Sin datos para mostrar.</em>'; return; }
        pane.innerHTML = `
            <div class="stat"><div class="k good">Máximo</div><div class="v">${fmt(stats.max)}</div></div>
            <div class="stat"><div class="k bad">Mínimo</div><div class="v">${fmt(stats.min)}</div></div>
            <div class="stat"><div class="k">Suma</div><div class="v">${fmt(stats.sum)}</div></div>
            <div class="stat"><div class="k">Promedio</div><div class="v">${fmt(stats.mean)}</div></div>
            <div class="stat"><div class="k">Moda</div><div class="v">${stats.mode === '–' ? '–' : fmt(stats.mode)}</div></div>
            <div class="stat"><div class="k">Varianza</div><div class="v">${fmt(stats.variance)}</div></div>
            <div class="stat"><div class="k">Desv. Estándar</div><div class="v">${fmt(stats.std)}</div></div>
        `;
    }
    drawComparison() {
        const type = document.querySelector('input[name="cmpType"]:checked').value;
        const a = document.getElementById('cmpA').value;
        const b = document.getElementById('cmpB').value;
        if (!a || !b || a === b) { this.charts.drawComparison(type, null, null, a, b); return; }
        let setA, setB;
        if (type === 'countries') {
            setA = this.store.data.filter(d => d.country === a).sort((x, y) => x.year - y.year);
            setB = this.store.data.filter(d => d.country === b).sort((x, y) => x.year - y.year);
        } else {
            setA = this.store.data.filter(d => d.year == a).map((d, i) => ({ ...d, x: i + 1 }));
            setB = this.store.data.filter(d => d.year == b).map((d, i) => ({ ...d, x: i + 1 }));
        }
        this.charts.drawComparison(type, setA, setB, a, b);
    }
    async handleFileChange(e) {
        const file = e.target.files?.[0]; if (!file) return;
        const text = await file.text();
        try {
            let parsed;
            if (file.name.toLowerCase().endsWith('.csv')) parsed = this.parseCSV(text);
            else {
                const json = JSON.parse(text);
                if (!Array.isArray(json)) throw new Error('JSON inválido. Debe ser un array de objetos');
                parsed = json.map(o => ({ country: String(o.country), year: Number(o.year), credits: Number(o.credits) }));
            }
            const allOk = parsed.every(r => typeof r.country === 'string' && Number.isFinite(r.year) && Number.isFinite(r.credits));
            if (!allOk) throw new Error('Datos inválidos. Verifica columnas y tipos.');
            this.store.setData(parsed);
            this.updateDatalists();
            document.getElementById('countrySearch').value = '';
            document.getElementById('yearSelect').value = '';
            this.drawCountryCharts('', '');
            this.drawComparison();
            alert('Datos cargados correctamente.');
        } catch (err) { console.error(err); alert('Error al cargar archivo: ' + err.message); }
    }
    parseCSV(text) {
        const [header, ...rows] = text.trim().split(/\r?\n/);
        const cols = header.split(',').map(h => h.trim().toLowerCase());
        const idxC = cols.indexOf('country'); const idxY = cols.indexOf('year'); const idxV = cols.indexOf('credits');
        if (idxC === -1 || idxY === -1 || idxV === -1) throw new Error('CSV debe tener columnas: country,year,credits');
        return rows.filter(r => r.trim().length > 0).map(r => { const parts = r.split(',').map(x => x.trim()); return { country: parts[idxC], year: +parts[idxY], credits: +parts[idxV] }; });
    }
    exportStatsCSV() {
        const country = document.getElementById('countrySearch').value.trim();
        const yearFilter = document.getElementById('yearSelect').value;
        const rows = this.store.filter(country, yearFilter);
        const values = rows.map(r => r.credits);
        const stats = Stats.calc(values);
        if (!stats) { alert('No hay estadísticas para exportar.'); return; }
        const csv = [
            'Métrica,Valor',
            `Máximo,${stats.max}`,
            `Mínimo,${stats.min}`,
            `Suma,${stats.sum}`,
            `Promedio,${stats.mean}`,
            `Moda,${stats.mode}`,
            `Varianza,${stats.variance}`,
            `Desviación Estándar,${stats.std}`
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `estadisticas_${country || 'todos'}.csv`; a.click(); URL.revokeObjectURL(url);
    }
}

// Inicializar app cuando DOM esté listo
window.addEventListener('DOMContentLoaded', () => {
    const app = new App(INITIAL_DATA);
    app.init();
});
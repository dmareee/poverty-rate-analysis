// ============================================
// DATA LOADING & PARSING
// ============================================

const CSV_PATH = '../dataset/Dataset_Kemiskinan.csv';

function parseNumber(str) {
    if (!str || str.trim() === '' || str.trim() === '*') return null;
    // Indonesian format: comma as decimal separator
    return parseFloat(str.replace(',', '.'));
}

async function loadCSV() {
    const response = await fetch(CSV_PATH);
    const text = await response.text();
    const lines = text.trim().split('\n').map(l => l.replace('\r', ''));
    const headers = lines[0].split(';');

    const data = [];
    const seen = new Set();

    for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(';');
        if (cols.length < headers.length) continue;

        // Deduplicate by Provinsi+KabKota
        const key = `${cols[0].trim()}_${cols[1].trim()}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const row = {
            Provinsi: cols[0].trim(),
            KabKota: cols[1].trim(),
            Kemiskinan: parseNumber(cols[2]),
            RLS: parseNumber(cols[3]),
            Pengeluaran: parseNumber(cols[4]),
            IPM: parseNumber(cols[5]),
            UHH: parseNumber(cols[6]),
            Sanitasi: parseNumber(cols[7]),
            AirMinum: parseNumber(cols[8]),
            TPT: parseNumber(cols[9]),
            TPAK: parseNumber(cols[10]),
            PDRB: parseNumber(cols[11]),
            Klasifikasi: parseInt(cols[12])
        };
        data.push(row);
    }
    return data;
}

// ============================================
// STATISTICS HELPERS
// ============================================

function mean(arr) {
    const valid = arr.filter(v => v !== null && !isNaN(v));
    return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
}

function pearsonCorrelation(x, y) {
    const pairs = [];
    for (let i = 0; i < x.length; i++) {
        if (x[i] !== null && y[i] !== null && !isNaN(x[i]) && !isNaN(y[i])) {
            pairs.push([x[i], y[i]]);
        }
    }
    if (pairs.length < 3) return 0;

    const n = pairs.length;
    const sumX = pairs.reduce((s, p) => s + p[0], 0);
    const sumY = pairs.reduce((s, p) => s + p[1], 0);
    const sumXY = pairs.reduce((s, p) => s + p[0] * p[1], 0);
    const sumX2 = pairs.reduce((s, p) => s + p[0] * p[0], 0);
    const sumY2 = pairs.reduce((s, p) => s + p[1] * p[1], 0);

    const num = n * sumXY - sumX * sumY;
    const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    return den === 0 ? 0 : num / den;
}

function formatNumber(num, decimals = 2) {
    if (num === null || isNaN(num)) return '-';
    return num.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// ============================================
// CHART.JS GLOBAL CONFIG
// ============================================

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 11;
Chart.defaults.color = '#94a3b8';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.pointStyleWidth = 10;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15, 23, 42, 0.95)';
Chart.defaults.plugins.tooltip.titleColor = '#f1f5f9';
Chart.defaults.plugins.tooltip.bodyColor = '#cbd5e1';
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.1)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.displayColors = true;
Chart.defaults.plugins.tooltip.boxPadding = 4;

// ============================================
// COLOR PALETTE
// ============================================

const COLORS = {
    blue: '#3b82f6',
    purple: '#8b5cf6',
    green: '#10b981',
    red: '#ef4444',
    orange: '#f59e0b',
    cyan: '#06b6d4',
    pink: '#ec4899',
    amber: '#f59e0b',
    lime: '#84cc16',
    indigo: '#6366f1',
    teal: '#14b8a6',
    rose: '#f43f5e',
    blueBg: 'rgba(59, 130, 246, 0.12)',
    purpleBg: 'rgba(139, 92, 246, 0.12)',
    greenBg: 'rgba(16, 185, 129, 0.12)',
    redBg: 'rgba(239, 68, 68, 0.12)',
};

const GRID_COLOR = 'rgba(255, 255, 255, 0.04)';
const BORDER_COLOR = 'rgba(255, 255, 255, 0.08)';

// ============================================
// HEATMAP (Canvas drawn manually)
// ============================================

function correlationColor(r) {
    // Diverging color scale: red(-1) -> white(0) -> blue(+1)
    const clamp = Math.max(-1, Math.min(1, r));
    if (clamp < 0) {
        const t = 1 + clamp; // 0 to 1
        const red = Math.round(239 + (245 - 239) * t);
        const green = Math.round(68 + (245 - 68) * t);
        const blue = Math.round(68 + (245 - 68) * t);
        return `rgb(${red}, ${green}, ${blue})`;
    } else {
        const t = clamp; // 0 to 1
        const red = Math.round(245 + (29 - 245) * t);
        const green = Math.round(245 + (78 - 245) * t);
        const blue = Math.round(245 + (216 - 245) * t);
        return `rgb(${red}, ${green}, ${blue})`;
    }
}

function drawHeatmap(data) {
    const numericCols = ['Kemiskinan', 'RLS', 'Pengeluaran', 'IPM', 'UHH', 'Sanitasi', 'AirMinum', 'TPT', 'TPAK', 'PDRB'];
    const shortLabels = ['Kemiskinan', 'RLS', 'Pengeluaran', 'IPM', 'UHH', 'Sanitasi', 'Air Minum', 'TPT', 'TPAK', 'PDRB'];

    const n = numericCols.length;
    const corrMatrix = [];

    for (let i = 0; i < n; i++) {
        corrMatrix[i] = [];
        for (let j = 0; j < n; j++) {
            const xArr = data.map(d => d[numericCols[i]]);
            const yArr = data.map(d => d[numericCols[j]]);
            corrMatrix[i][j] = pearsonCorrelation(xArr, yArr);
        }
    }

    const canvas = document.getElementById('heatmapCanvas');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const cellSize = 62;
    const labelPadding = 110;
    const totalSize = labelPadding + n * cellSize + 10;

    canvas.width = totalSize * dpr;
    canvas.height = totalSize * dpr;
    canvas.style.width = totalSize + 'px';
    canvas.style.height = totalSize + 'px';
    ctx.scale(dpr, dpr);

    // Draw cells
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const x = labelPadding + j * cellSize;
            const y = labelPadding + i * cellSize;
            const r = corrMatrix[i][j];

            ctx.fillStyle = correlationColor(r);
            ctx.beginPath();
            const radius = 4;
            ctx.roundRect(x + 1, y + 1, cellSize - 2, cellSize - 2, radius);
            ctx.fill();

            // Value text
            const brightness = Math.abs(r);
            ctx.fillStyle = brightness > 0.5 ? '#fff' : '#1e293b';
            ctx.font = `600 ${cellSize > 50 ? 11 : 9}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(r.toFixed(2), x + cellSize / 2, y + cellSize / 2);
        }
    }

    // Row labels (left)
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
        ctx.fillText(shortLabels[i], labelPadding - 8, labelPadding + i * cellSize + cellSize / 2);
    }

    // Column labels (top, rotated)
    ctx.textAlign = 'left';
    for (let j = 0; j < n; j++) {
        ctx.save();
        ctx.translate(labelPadding + j * cellSize + cellSize / 2, labelPadding - 8);
        ctx.rotate(-Math.PI / 4);
        ctx.fillText(shortLabels[j], 0, 0);
        ctx.restore();
    }
}

// ============================================
// BAR CHART - Distribusi Klasifikasi per Provinsi
// ============================================

function createBarChart(data) {
    // Aggregate per province
    const provData = {};
    data.forEach(d => {
        if (!provData[d.Provinsi]) {
            provData[d.Provinsi] = { miskin: 0, tidakMiskin: 0 };
        }
        if (d.Klasifikasi === 1) {
            provData[d.Provinsi].miskin++;
        } else {
            provData[d.Provinsi].tidakMiskin++;
        }
    });

    const provinces = Object.keys(provData).sort((a, b) => provData[b].miskin - provData[a].miskin);
    const miskinData = provinces.map(p => provData[p].miskin);
    const tidakMiskinData = provinces.map(p => provData[p].tidakMiskin);

    const ctx = document.getElementById('barDistribusiChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: provinces,
            datasets: [
                {
                    label: 'Kemiskinan Tinggi (1)',
                    data: miskinData,
                    backgroundColor: createGradient(ctx, COLORS.red, 'rgba(239, 68, 68, 0.5)'),
                    borderColor: COLORS.red,
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false,
                },
                {
                    label: 'Kemiskinan Rendah (0)',
                    data: tidakMiskinData,
                    backgroundColor: createGradient(ctx, COLORS.blue, 'rgba(59, 130, 246, 0.5)'),
                    borderColor: COLORS.blue,
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false,
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                },
                tooltip: {
                    callbacks: {
                        title: (items) => items[0].label,
                        label: (item) => `${item.dataset.label}: ${item.raw} Kab/Kota`
                    }
                }
            },
            scales: {
                x: {
                    stacked: true,
                    grid: { color: GRID_COLOR },
                    border: { color: BORDER_COLOR },
                    title: { display: true, text: 'Jumlah Kabupaten/Kota', color: '#64748b', font: { weight: 500 } }
                },
                y: {
                    stacked: true,
                    grid: { display: false },
                    border: { color: BORDER_COLOR },
                    ticks: { font: { size: 10 } }
                }
            }
        }
    });
}

function createGradient(ctx, color1, color2) {
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    return gradient;
}

// ============================================
// DONUT CHART - Proporsi Keseluruhan
// ============================================

function createDonutChart(data) {
    const miskin = data.filter(d => d.Klasifikasi === 1).length;
    const tidakMiskin = data.filter(d => d.Klasifikasi === 0).length;

    const ctx = document.getElementById('donutChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Kemiskinan Rendah (0)', 'Kemiskinan Tinggi (1)'],
            datasets: [{
                data: [tidakMiskin, miskin],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(239, 68, 68, 1)',
                ],
                borderWidth: 2,
                hoverBorderWidth: 3,
                hoverOffset: 8,
                spacing: 3,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (item) => {
                            const pct = ((item.raw / data.length) * 100).toFixed(1);
                            return `${item.label}: ${item.raw} (${pct}%)`;
                        }
                    }
                }
            }
        },
        plugins: [{
            id: 'centerText',
            afterDraw(chart) {
                const { ctx, chartArea: { width, height, left, top } } = chart;
                ctx.save();
                const centerX = left + width / 2;
                const centerY = top + height / 2;

                ctx.font = "800 28px 'Inter', sans-serif";
                ctx.fillStyle = '#f1f5f9';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(data.length, centerX, centerY - 10);

                ctx.font = "500 11px 'Inter', sans-serif";
                ctx.fillStyle = '#64748b';
                ctx.fillText('Total Data', centerX, centerY + 14);
                ctx.restore();
            }
        }]
    });

    // Stats below donut
    const statsContainer = document.getElementById('donutStats');
    const pctMiskin = ((miskin / data.length) * 100).toFixed(1);
    const pctTidakMiskin = ((tidakMiskin / data.length) * 100).toFixed(1);
    statsContainer.innerHTML = `
        <div class="donut-stat-item">
            <div class="donut-stat-color" style="background: ${COLORS.blue}"></div>
            <span class="donut-stat-text">Rendah: <span class="donut-stat-value">${tidakMiskin}</span> (${pctTidakMiskin}%)</span>
        </div>
        <div class="donut-stat-item">
            <div class="donut-stat-color" style="background: ${COLORS.red}"></div>
            <span class="donut-stat-text">Tinggi: <span class="donut-stat-value">${miskin}</span> (${pctMiskin}%)</span>
        </div>
    `;
}

// ============================================
// LINE CHART - Pola Kemiskinan Tinggi
// ============================================

let lineChartInstance = null;

function createLineChart(data, metric = 'all') {
    // Sort by Kemiskinan desc, take top 30
    const sorted = [...data]
        .filter(d => d.Kemiskinan !== null)
        .sort((a, b) => b.Kemiskinan - a.Kemiskinan)
        .slice(0, 30);

    const labels = sorted.map(d => d.KabKota);

    const datasets = [];

    if (metric === 'all' || metric === 'kemiskinan') {
        datasets.push({
            label: 'Kemiskinan (%)',
            data: sorted.map(d => d.Kemiskinan),
            borderColor: COLORS.red,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: metric === 'kemiskinan',
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointBackgroundColor: COLORS.red,
            pointBorderColor: '#0a0e1a',
            pointBorderWidth: 2,
            yAxisID: 'y',
        });
    }

    if (metric === 'all' || metric === 'ipm') {
        datasets.push({
            label: 'IPM',
            data: sorted.map(d => d.IPM),
            borderColor: COLORS.cyan,
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: metric === 'ipm',
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: COLORS.cyan,
            pointBorderColor: '#0a0e1a',
            pointBorderWidth: 2,
            yAxisID: 'y',
        });
    }

    if (metric === 'all' || metric === 'pengeluaran') {
        datasets.push({
            label: 'Pengeluaran (Ribu)',
            data: sorted.map(d => d.Pengeluaran ? d.Pengeluaran / 1000 : null),
            borderColor: COLORS.green,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: metric === 'pengeluaran',
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: COLORS.green,
            pointBorderColor: '#0a0e1a',
            pointBorderWidth: 2,
            yAxisID: 'y1',
        });
    }

    const ctx = document.getElementById('lineChart').getContext('2d');

    if (lineChartInstance) {
        lineChartInstance.destroy();
    }

    lineChartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                },
                tooltip: {
                    callbacks: {
                        title: (items) => {
                            const idx = items[0].dataIndex;
                            return `${sorted[idx].KabKota} (${sorted[idx].Provinsi})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: GRID_COLOR },
                    border: { color: BORDER_COLOR },
                    ticks: {
                        maxRotation: 65,
                        minRotation: 45,
                        font: { size: 9 }
                    }
                },
                y: {
                    position: 'left',
                    grid: { color: GRID_COLOR },
                    border: { color: BORDER_COLOR },
                    title: { display: true, text: 'Kemiskinan (%) / IPM', color: '#64748b', font: { weight: 500, size: 10 } },
                },
                y1: {
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    border: { color: BORDER_COLOR },
                    title: { display: true, text: 'Pengeluaran (Ribu)', color: '#64748b', font: { weight: 500, size: 10 } },
                    display: metric === 'all' || metric === 'pengeluaran',
                }
            },
            animation: {
                duration: 800,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// ============================================
// SCATTER PLOTS
// ============================================

function createScatterChart(canvasId, data, xKey, yKey, xLabel, yLabel, color, bgColor) {
    const scatterData = data
        .filter(d => d[xKey] !== null && d[yKey] !== null)
        .map(d => ({
            x: d[xKey],
            y: d[yKey],
            label: d.KabKota,
            provinsi: d.Provinsi,
            klasifikasi: d.Klasifikasi
        }));

    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'Kemiskinan Rendah',
                    data: scatterData.filter(d => d.klasifikasi === 0),
                    backgroundColor: 'rgba(59, 130, 246, 0.45)',
                    borderColor: 'rgba(59, 130, 246, 0.7)',
                    borderWidth: 1,
                    pointRadius: 4,
                    pointHoverRadius: 8,
                    pointHoverBorderWidth: 2,
                },
                {
                    label: 'Kemiskinan Tinggi',
                    data: scatterData.filter(d => d.klasifikasi === 1),
                    backgroundColor: 'rgba(239, 68, 68, 0.55)',
                    borderColor: 'rgba(239, 68, 68, 0.8)',
                    borderWidth: 1,
                    pointRadius: 5,
                    pointHoverRadius: 9,
                    pointHoverBorderWidth: 2,
                    pointStyle: 'triangle',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: { font: { size: 10 } }
                },
                tooltip: {
                    callbacks: {
                        title: () => '',
                        label: (item) => {
                            const d = item.raw;
                            return [
                                `${d.label} (${d.provinsi})`,
                                `${xLabel}: ${formatNumber(d.x)}`,
                                `${yLabel}: ${formatNumber(d.y)}`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: GRID_COLOR },
                    border: { color: BORDER_COLOR },
                    title: { display: true, text: xLabel, color: '#64748b', font: { weight: 500, size: 10 } }
                },
                y: {
                    grid: { color: GRID_COLOR },
                    border: { color: BORDER_COLOR },
                    title: { display: true, text: yLabel, color: '#64748b', font: { weight: 500, size: 10 } }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart',
            }
        }
    });
}

// ============================================
// SUMMARY CARDS
// ============================================

function updateSummary(data) {
    const avgK = mean(data.map(d => d.Kemiskinan));
    const avgI = mean(data.map(d => d.IPM));
    const avgP = mean(data.map(d => d.Pengeluaran));
    const highPov = data.filter(d => d.Klasifikasi === 1).length;
    const provinces = new Set(data.map(d => d.Provinsi));

    animateValue('avgKemiskinan', avgK, '%', 2);
    animateValue('avgIPM', avgI, '', 2);
    animateValue('avgPengeluaran', avgP, '', 0, true);
    animateValue('highPoverty', highPov, ' daerah', 0);

    document.getElementById('totalData').textContent = data.length;
    document.getElementById('totalProvinsi').textContent = provinces.size;
}

function animateValue(elementId, target, suffix = '', decimals = 2, isLarge = false) {
    const el = document.getElementById(elementId);
    const duration = 1500;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4); // ease out quart

        const current = target * eased;
        if (isLarge) {
            el.textContent = Math.round(current).toLocaleString('id-ID') + suffix;
        } else {
            el.textContent = current.toFixed(decimals) + suffix;
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

// ============================================
// LINE CHART CONTROLS
// ============================================

function setupLineChartControls(data) {
    const buttons = document.querySelectorAll('.toolbar-btn[data-metric]');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            createLineChart(data, btn.dataset.metric);
        });
    });
}

// ============================================
// INTERSECTION OBSERVER (Scroll animations)
// ============================================

function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.chart-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        observer.observe(section);
    });
}

// ============================================
// INITIALIZATION
// ============================================

async function init() {
    try {
        const data = await loadCSV();
        console.log(`Loaded ${data.length} unique records`);

        // 1. Summary Cards
        updateSummary(data);

        // 2. Correlation Heatmap
        drawHeatmap(data);

        // 3. Bar Chart (Distribusi)
        createBarChart(data);

        // 4. Donut Chart
        createDonutChart(data);

        // 5. Line Chart (Top kemiskinan)
        createLineChart(data, 'all');
        setupLineChartControls(data);

        // 6. Scatter Plots
        createScatterChart(
            'scatterKemiskinanPengeluaran', data,
            'Kemiskinan', 'Pengeluaran',
            'Kemiskinan (%)', 'Pengeluaran',
            COLORS.cyan, 'rgba(6, 182, 212, 0.15)'
        );

        createScatterChart(
            'scatterKemiskinanIPM', data,
            'Kemiskinan', 'IPM',
            'Kemiskinan (%)', 'IPM',
            COLORS.pink, 'rgba(236, 72, 153, 0.15)'
        );

        createScatterChart(
            'scatterKemiskinanPDRB', data,
            'Kemiskinan', 'PDRB',
            'Kemiskinan (%)', 'PDRB',
            COLORS.amber, 'rgba(245, 158, 11, 0.15)'
        );

        createScatterChart(
            'scatterIPMPDRB', data,
            'IPM', 'PDRB',
            'IPM', 'PDRB',
            COLORS.lime, 'rgba(132, 204, 22, 0.15)'
        );

        // 7. Scroll animations
        setupScrollAnimations();

    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Start app
document.addEventListener('DOMContentLoaded', init);

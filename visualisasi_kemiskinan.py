"""
=============================================================================
VISUALISASI DATA KEMISKINAN INDONESIA
=============================================================================
Salin setiap bagian di bawah ini ke dalam cell baru di notebook Colab Anda.
Pastikan cell-cell sebelumnya (import, load data, preprocessing) sudah 
dijalankan terlebih dahulu sehingga variabel `df_clean` sudah tersedia.

Kolom numerik yang digunakan (outlier_cols):
    Kemiskinan, RLS, Pengeluaran, IPM, UHH, Sanitasi, AirMinum, TPT, TPAK, PDRB
=============================================================================
"""

# ============================================================================
# CELL 1: Setup – kolom dan palet warna
# ============================================================================
# Salin dari baris ini ke bawah dan tempel di cell notebook baru

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import seaborn as sns
import numpy as np
import pandas as pd
import warnings

warnings.filterwarnings('ignore')
%matplotlib inline

# Daftar kolom numerik
outlier_cols = ['Kemiskinan', 'RLS', 'Pengeluaran', 'IPM', 'UHH',
                'Sanitasi', 'AirMinum', 'TPT', 'TPAK', 'PDRB']

# Palet warna premium
COLOR_PRIMARY   = '#4361EE'
COLOR_SECONDARY = '#3A0CA3'
COLOR_ACCENT    = '#F72585'
COLOR_WARN      = '#FF6B35'
COLOR_SUCCESS   = '#06D6A0'
COLOR_DARK      = '#1B1B2F'
COLOR_LIGHT     = '#E2E8F0'

palette_class = {0: COLOR_PRIMARY, 1: COLOR_ACCENT}

sns.set_theme(style='whitegrid', font_scale=1.1,
              rc={'figure.dpi': 120, 'savefig.dpi': 150,
                  'axes.edgecolor': '#CBD5E1',
                  'grid.color': '#F1F5F9'})

print('✅ Setup selesai – variabel dan palet warna siap.')


# ============================================================================
# CELL 2: VISUALISASI 1 – Heatmap Korelasi Antar Kolom Numerik
# ============================================================================
# Salin dari baris ini ke bawah dan tempel di cell notebook baru

corr = df_clean[outlier_cols].corr()

fig, ax = plt.subplots(figsize=(13, 10))

mask = np.triu(np.ones_like(corr, dtype=bool))

cmap = sns.diverging_palette(230, 20, as_cmap=True)

sns.heatmap(
    corr,
    mask=mask,
    annot=True,
    fmt='.2f',
    cmap=cmap,
    center=0,
    vmin=-1, vmax=1,
    linewidths=0.8,
    linecolor='white',
    square=True,
    cbar_kws={'label': 'Koefisien Korelasi Pearson', 'shrink': 0.8},
    annot_kws={'size': 9, 'fontweight': 'bold'},
    ax=ax
)

ax.set_title('Matriks Korelasi Antar Variabel Numerik\nDataset Kemiskinan Indonesia',
             fontsize=16, fontweight='bold', pad=20, color=COLOR_DARK)
ax.set_xticklabels(ax.get_xticklabels(), rotation=45, ha='right', fontsize=10)
ax.set_yticklabels(ax.get_yticklabels(), rotation=0, fontsize=10)

plt.tight_layout()
plt.show()

# Interpretasi singkat
print('\n📊 Interpretasi Korelasi:')
strong = corr.unstack()
strong = strong[strong.abs() < 1].sort_values(ascending=False)
print('   • Korelasi positif terkuat :', strong.idxmax(), f'({strong.max():.2f})')
print('   • Korelasi negatif terkuat :', strong.idxmin(), f'({strong.min():.2f})')


# ============================================================================
# CELL 3: VISUALISASI 2 – Bar Chart Distribusi Kategori Kemiskinan
# ============================================================================
# Salin dari baris ini ke bawah dan tempel di cell notebook baru

fig, axes = plt.subplots(1, 2, figsize=(16, 7), gridspec_kw={'width_ratios': [2, 1]})

# --- Panel kiri: Stacked bar per provinsi ---
ax1 = axes[0]

prov_class = df_clean.groupby(['Provinsi', 'Klasifikasi Kemiskinan']).size().unstack(fill_value=0)
prov_class.columns = ['Rendah (0)', 'Tinggi (1)']
prov_class = prov_class.sort_values('Tinggi (1)', ascending=True)

prov_class.plot(kind='barh', stacked=True, ax=ax1,
                color=[COLOR_PRIMARY, COLOR_ACCENT],
                edgecolor='white', linewidth=0.5)

ax1.set_xlabel('Jumlah Kabupaten/Kota', fontsize=12, fontweight='bold')
ax1.set_ylabel('')
ax1.set_title('Distribusi Klasifikasi Kemiskinan\nPer Provinsi',
              fontsize=14, fontweight='bold', color=COLOR_DARK, pad=15)
ax1.legend(title='Klasifikasi', frameon=True, fancybox=True, shadow=True,
           fontsize=9, title_fontsize=10)
ax1.tick_params(axis='y', labelsize=8)
ax1.spines['top'].set_visible(False)
ax1.spines['right'].set_visible(False)

# --- Panel kanan: Donut chart proporsi ---
ax2 = axes[1]

counts = df_clean['Klasifikasi Kemiskinan'].value_counts().sort_index()
labels = ['Kemiskinan\nRendah (0)', 'Kemiskinan\nTinggi (1)']
colors = [COLOR_PRIMARY, COLOR_ACCENT]
explode = (0.03, 0.06)

wedges, texts, autotexts = ax2.pie(
    counts, labels=labels, colors=colors, explode=explode,
    autopct='%1.1f%%', startangle=90, pctdistance=0.78,
    wedgeprops=dict(width=0.45, edgecolor='white', linewidth=2)
)

for t in autotexts:
    t.set_fontsize(11)
    t.set_fontweight('bold')
    t.set_color('white')
for t in texts:
    t.set_fontsize(10)

ax2.set_title(f'Proporsi Keseluruhan\n(Total: {len(df_clean)} data)',
              fontsize=14, fontweight='bold', color=COLOR_DARK, pad=15)

# Statistik ringkas di tengah donut
centre_circle = plt.Circle((0, 0), 0.35, fc='white', ec=COLOR_LIGHT, lw=1.5)
ax2.add_artist(centre_circle)
ax2.text(0, 0.05, f'{counts[0]}', ha='center', va='center',
         fontsize=18, fontweight='bold', color=COLOR_PRIMARY)
ax2.text(0, -0.12, 'Rendah', ha='center', va='center',
         fontsize=8, color='#64748B')

plt.tight_layout()
plt.show()

print('\n📊 Distribusi Klasifikasi Kemiskinan:')
print(f'   • Rendah (0): {counts[0]} daerah ({counts[0]/len(df_clean)*100:.1f}%)')
print(f'   • Tinggi (1): {counts[1]} daerah ({counts[1]/len(df_clean)*100:.1f}%)')


# ============================================================================
# CELL 4: VISUALISASI 3 – Line Chart Pola Kemiskinan Tinggi
# ============================================================================
# Salin dari baris ini ke bawah dan tempel di cell notebook baru

fig, axes = plt.subplots(2, 1, figsize=(16, 14), gridspec_kw={'height_ratios': [1.2, 1]})

# --- Panel atas: Top 30 daerah kemiskinan tertinggi (multi‑metric line) ---
ax_top = axes[0]

top30 = df_clean.nlargest(30, 'Kemiskinan')[['Provinsi', 'KabKota', 'Kemiskinan', 'IPM', 'Pengeluaran']].copy()
top30['Label'] = top30['KabKota'] + '\n(' + top30['Provinsi'].str[:8] + ')'
top30 = top30.reset_index(drop=True)

x = np.arange(len(top30))

# Kemiskinan (sumbu kiri)
line1 = ax_top.plot(x, top30['Kemiskinan'], marker='o', markersize=7,
                     linewidth=2.5, color=COLOR_ACCENT, label='Kemiskinan (%)',
                     zorder=3)
ax_top.fill_between(x, top30['Kemiskinan'], alpha=0.10, color=COLOR_ACCENT)

# IPM (sumbu kiri, beda skala → sumbu kanan)
ax_ipm = ax_top.twinx()
line2 = ax_ipm.plot(x, top30['IPM'], marker='s', markersize=5,
                     linewidth=2, color=COLOR_SUCCESS, label='IPM',
                     linestyle='--', zorder=2)

ax_top.set_xticks(x)
ax_top.set_xticklabels(top30['Label'], rotation=70, ha='right', fontsize=7)
ax_top.set_ylabel('Kemiskinan (%)', fontsize=11, fontweight='bold', color=COLOR_ACCENT)
ax_ipm.set_ylabel('IPM', fontsize=11, fontweight='bold', color=COLOR_SUCCESS)

# Gabungkan legend
lines = line1 + line2
labels_legend = [l.get_label() for l in lines]
ax_top.legend(lines, labels_legend, loc='upper right', frameon=True, fancybox=True, shadow=True)

ax_top.set_title('Top 30 Daerah dengan Tingkat Kemiskinan Tertinggi\nPerbandingan Kemiskinan (%) vs IPM',
                 fontsize=14, fontweight='bold', color=COLOR_DARK, pad=15)
ax_top.grid(True, alpha=0.3)
ax_top.spines['top'].set_visible(False)

# --- Panel bawah: Rata‑rata kemiskinan per provinsi (hanya yang ≥ 15%) ---
ax_bot = axes[1]

prov_avg = df_clean.groupby('Provinsi')['Kemiskinan'].mean().sort_values(ascending=False)
high_prov = prov_avg[prov_avg >= 10]  # Provinsi dengan rata-rata >= 10%

colors_bar = [COLOR_ACCENT if v >= 20 else COLOR_WARN if v >= 15 else COLOR_PRIMARY for v in high_prov.values]

bars = ax_bot.barh(high_prov.index, high_prov.values, color=colors_bar,
                    edgecolor='white', linewidth=0.5, height=0.7)

# Tambah label nilai
for bar, val in zip(bars, high_prov.values):
    ax_bot.text(val + 0.3, bar.get_y() + bar.get_height()/2,
                f'{val:.1f}%', va='center', fontsize=8, fontweight='bold', color=COLOR_DARK)

ax_bot.set_xlabel('Rata-rata Tingkat Kemiskinan (%)', fontsize=11, fontweight='bold')
ax_bot.set_title('Provinsi dengan Rata-rata Kemiskinan ≥ 10%\n(Analisis Pola Kemiskinan Tinggi)',
                 fontsize=14, fontweight='bold', color=COLOR_DARK, pad=15)
ax_bot.axvline(x=20, color=COLOR_ACCENT, linestyle='--', alpha=0.7, label='Batas Sangat Tinggi (20%)')
ax_bot.axvline(x=15, color=COLOR_WARN, linestyle='--', alpha=0.7, label='Batas Tinggi (15%)')
ax_bot.legend(loc='lower right', fontsize=9, frameon=True, fancybox=True)
ax_bot.spines['top'].set_visible(False)
ax_bot.spines['right'].set_visible(False)
ax_bot.invert_yaxis()

plt.tight_layout()
plt.show()

print('\n📊 Analisis Pola Kemiskinan Tinggi:')
print(f'   • Jumlah provinsi dengan rata-rata ≥ 20%: {len(prov_avg[prov_avg >= 20])}')
print(f'   • Jumlah provinsi dengan rata-rata 15–20%: {len(prov_avg[(prov_avg >= 15) & (prov_avg < 20)])}')
print(f'   • Daerah dengan kemiskinan tertinggi: {top30.iloc[0]["KabKota"]} ({top30.iloc[0]["Provinsi"]}) = {top30.iloc[0]["Kemiskinan"]:.2f}%')

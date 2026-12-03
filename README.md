# Poverty Rate in Indonesia Provinces

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Pandas](https://img.shields.io/badge/Pandas-Data%20Cleaning-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![NumPy](https://img.shields.io/badge/NumPy-Numerical%20Computing-013243?style=for-the-badge&logo=numpy&logoColor=white)](https://numpy.org/)
[![Matplotlib](https://img.shields.io/badge/Matplotlib-Visualization-11557C?style=for-the-badge)](https://matplotlib.org/)
[![Seaborn](https://img.shields.io/badge/Seaborn-Statistical%20Plots-4C72B0?style=for-the-badge)](https://seaborn.pydata.org/)
[![Google Colab](https://img.shields.io/badge/Google%20Colab-Notebook-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white)](https://colab.research.google.com/)
[![Looker Studio](https://img.shields.io/badge/Looker%20Studio-Live%20Dashboard-4285F4?style=for-the-badge&logo=looker&logoColor=white)](https://datastudio.google.com/reporting/22bb5263-4c9b-4aa0-8ca2-6dccaba93b50)

An end-to-end socio-economic data analysis and Business Intelligence project that cleans, standardizes, and models regional poverty indicators across 532 regency/city observations in 34 Indonesian provinces. By combining a reproducible Python preprocessing pipeline with statistical correlation analysis and an interactive Looker Studio dashboard, this project uncovers the primary drivers of regional poverty inequality to support data-driven policy prioritization.

🔗 **[Explore the Live Interactive Dashboard in Looker Studio](https://datastudio.google.com/reporting/22bb5263-4c9b-4aa0-8ca2-6dccaba93b50)**

---

## Overview

Regional welfare disparities remain a critical policy challenge across Indonesia's archipelago, where economic growth, educational attainment, and access to basic infrastructure vary dramatically between provinces. This repository documents the complete analytical workflow—from raw data quality auditing and locale-format standardization in **Python** to exploratory statistical modeling and executive dashboarding in **Looker Studio**.

![Looker Studio Dashboard Preview](assets/Poverty_Rate_Patterns.pdf)

---

## Problem & Purpose

### Problem Statement
Provincial and municipal policymakers face persistent regional poverty gaps, yet raw multi-indicator administrative datasets often suffer from formatting inconsistencies, duplicate entries, missing values, and extreme outliers that obscure true socio-economic patterns. Without standardized data and an interactive regional benchmark, it is difficult to isolate which human development or infrastructure factors correlate most strongly with high-poverty clusters.

### Project Objectives
- **Standardize & Validate Regional Data:** Eliminate locale-formatting errors, duplicate observations, missing cells, and extreme statistical skew to establish a reliable single source of truth.
- **Identify Key Socio-Economic Drivers:** Quantify linear relationships between regional poverty rates and indicators such as Human Development Index (HDI), per capita expenditure, education, life expectancy, unemployment, and basic services.
- **Map Regional Disparities:** Pinpoint provinces and regencies experiencing severe poverty (`≥ 10%`) and benchmark them against high-performing regions.
- **Deliver Self-Service BI:** Provide stakeholders with an interactive Looker Studio dashboard to filter, compare, and monitor provincial indicators dynamically.

---

## Dataset

The analysis uses `Dataset_Kemiskinan.csv` (sourced from official Indonesian national statistics and open government portals), containing **532 raw rows** (refined to **516 unique regency/city records** after deduplication) across **34 provinces** and **13 socio-economic variables**:

| Column | Type | Description |
| :--- | :--- | :--- |
| `Provinsi` | Categorical | Province name (34 provinces) |
| `KabKota` | Categorical | Regency or Municipality (*Kabupaten/Kota*) name |
| `Kemiskinan` | Numeric (`%`) | Percentage of population living below the poverty line |
| `RLS` | Numeric (Years) | Mean Years of Schooling (*Rata-rata Lama Sekolah*, population 15+) |
| `Pengeluaran` | Numeric (Thousand IDR) | Annual per capita expenditure per person |
| `IPM` | Numeric (Index) | Human Development Index (*Indeks Pembangunan Manusia* / HDI) |
| `UHH` | Numeric (Years) | Life Expectancy at birth (*Umur Harapan Hidup*) |
| `Sanitasi` | Numeric (`%`) | Households with access to proper sanitation facilities |
| `AirMinum` | Numeric (`%`) | Households with access to safe drinking water |
| `TPT` | Numeric (`%`) | Open Unemployment Rate (*Tingkat Pengangguran Terbuka*) |
| `TPAK` | Numeric (`%`) | Labor Force Participation Rate (*Tingkat Partisipasi Angkatan Kerja*) |
| `PDRB` | Numeric (IDR) | Gross Regional Domestic Product (*PDRB* at constant prices) |
| `Klasifikasi Kemiskinan` | Binary (`0` / `1`) | Poverty classification flag (`0` = Low/Non-Poor, `1` = High Poverty) |

---

## Tools Used

- **Data Ingestion & Wrangling:** Python (`pandas`, `numpy`), Google Colab
- **Statistical Visualization & EDA:** `matplotlib`, `seaborn`, `plotly`
- **Business Intelligence & Reporting:** Looker Studio ([Live Report](https://datastudio.google.com/reporting/22bb5263-4c9b-4aa0-8ca2-6dccaba93b50))

---

## Methodology

The analytical workflow follows a structured 5-stage pipeline implemented in `10122310_Damar_Syarafi_Ramadhan_Ujikom_LSP_Data_Analyst.ipynb`:

### 1. Data Ingestion & Schema Audit
- Loaded the semicolon-delimited raw CSV (`sep=';'`) into a `pandas` DataFrame (`532` rows × `13` columns).
- Audited structure and summary statistics (`df.info()`, `df.describe(include='all')`), identifying **8 numeric indicators stored as `object` strings** due to Indonesian comma decimal formatting (e.g., `"8,18055556"`).
- Detected **15 missing cells** across 4 columns (`IPM`: 6, `UHH`: 5, `AirMinum`: 3, `Sanitasi`: 1) and **16 exact duplicate rows (`3.01%`)**.

### 2. Data Type Standardization & Missing Value Imputation
- Replaced commas with decimal points (`,` → `.`) across all 8 string-encoded numeric columns (`Kemiskinan`, `RLS`, `IPM`, `UHH`, `Sanitasi`, `AirMinum`, `TPT`, `TPAK`) and cast them to `float64`.
- Applied **median imputation** to the 4 numeric columns containing null values to preserve central tendency without distortion from skew, reducing missing values from **15 to 0**.

### 3. Deduplication & Outlier Treatment (IQR Capping)
- Removed **16 duplicate records** via `drop_duplicates(keep='first')`, resulting in **516 clean, unique regional observations**.
- Applied **Interquartile Range (IQR) winsorization/capping** (`[Q1 − 1.5×IQR, Q3 + 1.5×IQR]`) across continuous numeric features to control extreme values while retaining all 516 regions (e.g., capping `46` poverty outliers at `26.48%`, `17` expenditure outliers at `16,540.38`, `28` HDI outliers, `42` unemployment outliers, and `55` GRDP outliers).
- Exported the standardized dataset to `kemiskinan_cleaned.csv`.

| Data Quality Metric | Raw Dataset (Before) | Cleaned Dataset (After) | Action Taken |
| :--- | :--- | :--- | :--- |
| **Total Records** | 532 rows | **516 rows** | Removed 16 exact duplicates (`3.01%`) |
| **Missing Cells** | 15 nulls (4 columns) | **0 nulls** | Median imputation per numeric feature |
| **Text-Encoded Numbers** | 8 `object` columns | **0 `object` numeric cols** | Comma-to-dot replacement & `float64` cast |
| **Extreme Skew / Outliers** | Unbounded fliers across 9 features | **Bounded within IQR** | Winsorized via `clip(lower=lb, upper=ub)` |

![Before IQR Outlier Boxplots](assets/outlier_capping_before.png)
![After IQR Outlier Boxplots](assets/outlier_capping_after.png)

### 4. Exploratory Data Analysis & Correlation Modeling
- Visualized univariate distributions (histograms with KDE) for core indicators (`Kemiskinan`, `Pengeluaran`, `IPM`, `PDRB`).
- Built a **Pearson correlation matrix heatmap** to quantify relationships between poverty rates and socio-economic variables.
- Aggregated provincial averages to rank high-poverty provinces (`≥ 10%`) and contrast Eastern vs. Western Indonesian benchmarks.

![Pearson Correlation Heatmap](assets/correlation_heatmap.png)

### 5. Interactive BI Dashboarding (Looker Studio)
- Connected the standardized dataset to **Looker Studio** to build the *Poverty Rate Patterns by Province* dashboard featuring 8 national KPI scorecards, a provincial map, a sortable provincial index table, HDI-vs-poverty rankings, basic services vs. expenditure comparisons, and dynamic province filtering.

![High Poverty Provinces Bar Chart](assets/high_poverty_provinces.png)

---

## Key Findings

- **National Baseline Across 516 Clean Regions:** Average provincial poverty stands at **`10.08%`** (median `7.53%`), alongside a mean **HDI of `70.08`**, **`6.62` years** of schooling (`RLS`), **`10,305.70` thousand IDR** per capita expenditure, **`69.65` years** life expectancy (`UHH`), **`78.36%`** sanitation access, **`86.04%`** drinking water access, and **`4.30%`** open unemployment (`TPT`).
- **Strongest Inverse Drivers of Poverty:** **Per Capita Expenditure (`r = -0.51`)** and **Human Development Index (`r = -0.51`)** show the strongest negative correlations with poverty rates, followed by **Life Expectancy (`r = -0.42`)** and **Proper Sanitation Access (`r = -0.41`)**.
- **Tight Expenditure–Human Capital Coupling:** Per capita expenditure exhibits a very strong positive correlation with **HDI (`r = +0.90`)**, while HDI strongly correlates with **Life Expectancy (`r = +0.71`)** and **Sanitation Access (`r = +0.63`)**.
- **Severe East–West Regional Disparity:** **10 of 34 provinces** average **`≥ 10%` poverty**, concentrated heavily in Eastern Indonesia—led by **Papua (`21.93%` poverty, HDI `61.66`, `4.92` yrs schooling)**, **Papua Barat (`21.7%`)**, **Nusa Tenggara Timur (`18.4%`)**, and **Maluku (`17.4%`)**. By contrast, **Bali (`3.40%` poverty, HDI `74.64`, `75.16%` labor participation)** and **DKI Jakarta (`6.13%` poverty, HDI `80.19`, `15,881.48` thousand IDR expenditure)** achieve significantly lower poverty alongside higher human capital.
- **Uneven Basic Infrastructure Scaling:** Provincial sanitation and clean drinking water coverage do not always scale linearly with local expenditure levels, revealing regions where public spending efficiency and infrastructure allocation diverge.

---

## Recommendations

- **Prioritize Eastern Indonesia Catch-Up Investments:** Direct targeted fiscal transfers and development programs toward provinces with `≥ 15%` poverty and HDI `< 65`—specifically **Papua**, **Papua Barat**, **Nusa Tenggara Timur**, and **Maluku**.
- **Target Human Capital & Education (`RLS`):** Expand secondary schooling access and vocational readiness in lagging regions (`RLS` < 6 years) to break intergenerational poverty cycles and lift regional HDI.
- **Align Infrastructure Budgets with Basic Service Gaps:** Audit sanitation (`78.36%` avg) and clean drinking water (`86.04%` avg) coverage at the regency level so local expenditure translates directly into measurable household infrastructure access.
- **Institutionalize Automated Data Audits:** Adopt the standardized Python validation pipeline (`kemiskinan_cleaned.csv`) prior to BI reporting to prevent duplicate records, locale-formatting bugs, and outlier distortion in recurring regional evaluations.

---

## How to Run / Reproduce

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/poverty-rate-indonesia-provinces.git
cd poverty-rate-indonesia-provinces
```

### 2. Install Python Dependencies
```bash
pip install pandas numpy matplotlib seaborn plotly jupyter
```

### 3. Run the Analysis Notebook
1. Place `Dataset_Kemiskinan.csv` inside your working directory (or update the CSV file path in the data loading cell if running outside Google Colab).
2. Open and execute `10122310_Damar_Syarafi_Ramadhan_Ujikom_LSP_Data_Analyst.ipynb` sequentially in **Jupyter Notebook** or **Google Colab** to reproduce all cleaning steps, IQR outlier treatment, EDA charts, and export `kemiskinan_cleaned.csv`.

### 4. View the Live Dashboard
Access the interactive Looker Studio dashboard directly in your browser:  
👉 **[Poverty Rate Patterns by Province — Looker Studio](https://datastudio.google.com/reporting/22bb5263-4c9b-4aa0-8ca2-6dccaba93b50)**

---

**Author:** Damar Syarafi Ramadhan  
*B.Sc. Information Systems | Data Analyst Portfolio Project*

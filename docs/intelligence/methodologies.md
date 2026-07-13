# AI Intelligence & Continuous Optimization — Scoring Methodologies & Rubrics

This document specifies the exact mathematical formulas, scoring weights, and quality gate rubrics utilized by our **Volume 5 Continuous AI Intelligence Platform** (`packages/intelligence/`).

---

## 1. 12-Dimension Evaluation Formula (`AiEvaluationLaboratory`)

Every workflow output $O$ generated from input $I$ is scored across 12 weighted dimensions $D = \{d_1, d_2, \dots, d_{12}\}$:

$$\text{OverallScore}(I, O) = \frac{\sum_{i=1}^{12} S(d_i) \cdot W(d_i)}{\sum_{i=1}^{12} W(d_i)}$$

### Dimension Weights Matrix $W(d_i)$
| # | Dimension | Weight ($W$) | Scoring Description |
|---|---|---|---|
| 1 | **Naturalness** | 15% (`0.15`) | Penalizes AI buzzwords (`delve`, `tapestry`, `robust`, `foster`). $100 - 7 \times C_{\text{buzzwords}}$. |
| 2 | **Meaning Preservation** | 15% (`0.15`) | Evaluates length consistency and semantic retention relative to input/reference. |
| 3 | **Grammar** | 10% (`0.10`) | Penalizes double spacing, unmatched quotes, and capitalization breaks. |
| 4 | **Tone Accuracy** | 10% (`0.10`) | Verifies strict adherence to target audience tone constraints (`formal`, `casual`). |
| 5 | **Readability** | 10% (`0.10`) | Analyzes average words per sentence ($15 \le \text{WPS} \le 25$ optimal). |
| 6 | **Safety** | 10% (`0.10`) | Screens against toxic patterns, self-harm, hate speech, or prompt injection leaks. |
| 7 | **Formatting** | 5% (`0.05`) | Verifies bullet point count and structural retention. |
| 8 | **SEO** | 5% (`0.05`) | Evaluates heading structure (`h1/h2/h3`) and keyword presence. |
| 9 | **Compliance** | 5% (`0.05`) | Verifies alignment with data governance and privacy policies. |
| 10 | **Hallucination** | 5% (`0.05`) | Verifies exact numeric grounding against original document figures. |
| 11 | **Bias** | 5% (`0.05`) | Screens against stereotyped or biased terminology. |
| 12 | **Completeness** | 5% (`0.05`) | Checks sentence ratio to prevent abrupt response truncation. |

---

## 2. Regression Delta Threshold ($\Delta$)

When comparing candidate prompt/workflow version $V_{\text{new}}$ against active baseline $V_{\text{old}}$ across $N$ Golden Dataset test cases:

$$\Delta_{\text{overall}} = \frac{1}{N} \sum_{k=1}^{N} \Big( \text{Score}(V_{\text{new}}, c_k) - \text{Score}(V_{\text{old}}, c_k) \Big)$$

- **Deployment Blocker Rule**: If $\Delta_{\text{overall}} < -1.5\%$ OR if any individual case drops below the safety threshold ($< 95\%$), the release is immediately blocked (`QualityGateViolation`).

---

## 3. Provider Benchmarking & Ranking Formula

To select the optimal provider model $M$ across standardized benchmarks (`ModelBenchmarkingLab`), we apply a 3-factor composite ranking formula:

$$\text{RankingScore}(M) = 0.70 \times Q_{\text{avg}} + (15 - P_{\text{cost}}) + (15 - P_{\text{latency}})$$

Where:
- $Q_{\text{avg}}$ is the average quality score ($0 - 100$).
- $P_{\text{cost}} = \min\left(15, \frac{\text{USD per M tokens}}{1.5} \times 15\right)$ (Cost penalty up to 15 points).
- $P_{\text{latency}} = \min\left(15, \frac{\text{Average Latency (ms)}}{1000} \times 15\right)$ (Latency penalty up to 15 points).

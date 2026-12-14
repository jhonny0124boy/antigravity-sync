# Academic & Research Presentation Guide

## 1. Standard Academic Slide Blueprint
Adapt slide count to presentation length (e.g., 12–18 slides for a 15-minute conference/seminar talk):

1. **Title Slide**: Paper title, authors, affiliation, venue/year, presenter name.
2. **Research Background & Motivation**: Real-world context + why the problem matters now.
3. **Problem Definition & Research Questions**: Formal problem statement, inputs/outputs, RQ1–RQ3.
4. **Literature Review & Related Work Comparison**: Structured comparison matrix (Method × Strengths × Limitations vs. Ours).
5. **Proposed Methodology (Overview)**: High-level pipeline or system architecture diagram — follow [academic-diagram-design.md](./academic-diagram-design.md) (native editable shapes & connectors).
6. **Model Architecture (Deep Dive)**: Component-by-component breakdown preserving exact module names and tensor/data flow — follow [academic-diagram-design.md](./academic-diagram-design.md).
7. **Mathematical Formulation & Loss Functions**: Key equations with symbol table and plain-language intuition.
8. **Datasets & Experimental Setup**: Benchmarks, statistics, baselines, hyperparameters, hardware.
9. **Evaluation Metrics**: Exact metric definitions (e.g., Recall@K, NDCG@K, F1, BLEU, Latency).
10. **Main Experimental Results**: Faithful table or native chart highlighting best/second-best results and relative gains.
11. **Ablation Study**: Quantified impact of removing/modifying each proposed component.
12. **Qualitative Analysis / Case Study**: Concrete example illustrating *why* the method works.
13. **Discussion & Limitations**: Honest failure modes, compute/data trade-offs, scope boundaries.
14. **Conclusion & Future Work**: 3 crisp takeaways + concrete next directions.

## 2. Strict Academic Integrity Rules
- **Zero Fabrication**: Never invent numbers, p-values, citations, baselines, or ablation scores. If a value is missing from the source paper, mark it `[N/A]` or omit it.
- **Exact Terminology**: Preserve original model names, variable symbols ($L_{total}$, $\alpha$, $h_t$), and dataset names.
- **Source Attribution**: Include compact citations (`Author et al., Venue Year` or `Table 2 in paper`) in the slide footer or caption.
- **Presenter-Friendly Explanations**: Next to every equation or architecture block, add a 1-line intuition callout so the speaker can explain *what it does* without reading symbols verbatim.

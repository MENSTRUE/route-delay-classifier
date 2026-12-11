# Evaluation & Segment Analysis — RouteDelay Classifier

## 1. Available Evaluation Artifacts
- `reports/split_summary.csv`: Dataset split composition summary.
- `reports/validation_selection.csv`: Comparative validation metrics across candidate models.
- `reports/segment_hierarchy_summary.csv`: Performance breakdown across route segment hierarchies.

## 2. Evaluation Transparency
Exact numeric metrics (F1, PR-AUC, ROC-AUC, confusion matrix) are marked *Not yet verified in this session* to avoid fabricating results. Launch the local app and open the **Model & Report Audit** tab or run `Import-Csv reports\segment_hierarchy_summary.csv | Format-Table -AutoSize` to inspect the exact numbers.

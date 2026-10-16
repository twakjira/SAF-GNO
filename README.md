<div align="center">

# SAF-GNO

---

### Certified drift verification for agentic configuration of steel-building product families using a physics-informed graph neural operator with statically admissible force fields

[![Project page](https://img.shields.io/badge/PROJECT-PAGE-blue?style=for-the-badge)](https://twakjira.github.io/SAF-GNO/)
[![Paper](https://img.shields.io/badge/PAPER-UNDER%20REVIEW-red?style=for-the-badge)](#citation)
[![Data](https://img.shields.io/badge/DATA-PUBLIC-brightgreen?style=for-the-badge)](#data)
[![Docs](https://img.shields.io/badge/DOCS-MANUAL-orange?style=for-the-badge)](https://twakjira.github.io/SAF-GNO/manual/)

[Tadesse G. Wakjira](https://www.ai4riselab.com), [Hana L. Goshu](https://www.hanagoshu.com)

*Under Review*

</div>

## Overview

Configuration agents need verification tools whose decisions are correct for each proposed building. SAF-GNO
generates a displacement space and exactly equilibrated member force fields for each steel frame, refined by a few
Krylov iterations with guaranteed Prager–Synge bounds. Each certified drift decision is correct for the linear elastic
frame model for any values of the network parameters. A learned self-stress space and a learned equilibration operator reduce the iterations required for
certification.

<p align="center"><img src="docs/assets/fig_architecture.jpg" width="820" alt="Architecture of SAF-GNO"></p>

SAF-GNO required 0.254 and 0.627 Krylov iterations per assessment on the StAnD and steel
frame family test datasets, 15.1% and 27.2% fewer, respectively, than the best-performing graph neural
network baseline with an equal number of displacement modes. Relative to multigrid preconditioned conjugate gradients,
the reductions were 80.2% and 85.8%. No incorrect classification was certified. In the configuration of a product family, the certified tools processed
4,175 agent calls without an incorrect classification, while the same trained model without the
certificate made 268 false acceptances.
The project page is at [https://twakjira.github.io/SAF-GNO/](https://twakjira.github.io/SAF-GNO/).

## Status

Source code, the generator of the steel frame family, and trained model parameters will be released on acceptance.
The [manual](https://twakjira.github.io/SAF-GNO/manual/) describes the installation, the verification tools, the evaluation, and the case study.

## Architectural contributions

| Module | Description |
|---|---|
| M1 | Learned self-stress space of member force modes projected exactly onto the null space of the equilibrium operator |
| M2 | Learned equilibration operator, a correction linear in the loads added to the lift of the force method |

## Results

Mean number of Krylov iterations required for certification and certification rate after *k* iterations, averaged over
five seeds for the neural network models.

| Method | StAnD, iterations | StAnD, *k* = 0 (%) | StAnD, *k* = 2 (%) | Steel frame family, iterations | Steel frame family, *k* = 0 (%) | Steel frame family, *k* = 2 (%) |
|---|---:|---:|---:|---:|---:|---:|
| **SAF-GNO** | **0.254** | **89.3** | **97.4** | **0.627** | **64.7** | **95.9** |
| AGNO, stage 2 | 0.331 | 85.8 | 96.8 | 0.861 | 55.8 | 93.8 |
| FCLGA, stage 2 | 0.299 | 87.4 | 97.1 | 1.086 | 46.2 | 91.7 |
| GNN-POD, stage 2 | 0.503 | 78.8 | 95.2 | 1.451 | 36.7 | 86.7 |
| AGNO, stage 1 | 0.425 | 81.7 | 96.0 | 1.231 | 45.4 | 89.4 |
| FCLGA, stage 1 | 0.448 | 81.8 | 95.5 | 1.588 | 35.3 | 85.0 |
| GNN-POD, stage 1 | 0.462 | 81.0 | 95.3 | 1.759 | 31.7 | 82.2 |
| AMG-PCG | 1.282 | 46.2 | 85.6 | 4.400 | 0.5 | 42.5 |
| Two-level CG | 6.415 | 44.8 | 60.0 | 15.132 | 0.6 | 11.7 |
| PCG | 9.463 | 33.7 | 53.5 | 19.227 | 0.0 | 6.7 |

## Data

| Source | Use |
|---|---|
| [StAnD](https://github.com/zurutech/stand) | Public frames for training, validation, and tests, including larger frames |
| Steel frame family | Industrialized steel moment frames with loads and drift limits based on design standards, released on acceptance |

## Citation

```bibtex
@article{wakjira2026safgno,
  title   = {Certified drift verification for agentic configuration of steel-building product families using a
             physics-informed graph neural operator with statically admissible force fields},
  author  = {Wakjira, Tadesse G. and Goshu, Hana L.},
  journal = {Under Review},
  year    = {2026}
}
```

## Authors

[Tadesse G. Wakjira](https://www.ai4riselab.com), Kennesaw State University

[Hana L. Goshu](https://www.hanagoshu.com), The Hong Kong Polytechnic University

## Development

Developed by the [AI4RISE Lab](https://www.ai4riselab.com).

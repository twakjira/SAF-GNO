# SAF-GNO

SAF-GNO is a physics-informed graph neural operator for the certified drift verification of steel frames in agentic
configuration. For each frame configuration, the model generates a displacement space, a learned self-stress space, and a
learned equilibration operator. The fields are refined by a few Krylov iterations, and a Prager–Synge enclosure bounds every
monitored drift from below and above. A decision is certified only when the interval excludes the serviceability limit.
Therefore, every certified decision is correct for any value of the model parameters.

![Architecture of SAF-GNO](https://twakjira.github.io/SAF-GNO/assets/fig_architecture.jpg)

## What the repository provides

The code and the trained model parameters will be released in the repository upon acceptance. The documentation describes
the release.

| Item | Location | Description |
|---|---|---|
| Verification tools | `release/safgno` | Python package and `python -m safgno` command with the six verification tools of the agentic study |
| Trained model parameters | `release/models` | Parameters of SAF-GNO for five random seeds on the StAnD frames and the steel frame family, with the settings of the certified refinement |
| Steel frame family | `safgno.sample`, `safgno.briefs` | Generator of the industrialized steel moment frames with the loads, the monitored drift ratios, and the 12 building variants of the agentic study |
| Knowledge base | `safgno.knowledge` | Section catalog, platform rules, load and drift provisions, and tool specification |
| Evaluation and training | `python -m safgno evaluate`, `python -m safgno train` | Certified evaluation on the test datasets and the two training stages |
| Agentic study | `python -m safgno agent`, `python -m safgno replay` | Greedy and large language model agents, the logged proposals of the greedy agent, and the replays of the certified tools |

## Results

On the test datasets of 193 StAnD frames and 250 steel moment frames, SAF-GNO required 0.254 and 0.627 Krylov iterations per
certified assessment. The two values are 15.1% and 27.2% lower than those of the best-performing learned baseline with the
same number of displacement modes. No incorrect classification was certified. In the configuration of a product family with
12 building variants, the certified tools processed 4,175 agent calls without an incorrect classification, whereas the same
learned model without the certificate accepted 268 proposals exceeding the limit.

| Method | StAnD iterations | StAnD, certified before any iteration (%) | Steel family iterations | Steel family, certified before any iteration (%) |
|---|---:|---:|---:|---:|
| SAF-GNO | 0.254 | 89.3 | 0.627 | 64.7 |
| AGNO | 0.331 | 85.8 | 0.861 | 55.8 |
| FCLGA | 0.299 | 87.4 | 1.086 | 46.2 |
| GNN-POD | 0.503 | 78.8 | 1.451 | 36.7 |
| AMG-PCG | 1.282 | 46.2 | 4.400 | 0.5 |

The values are means over five random seeds for the learned models after the second training stage.

## Where to start

- [Installation](installation.md) sets up the environment.
- [Quick start](quickstart.md) verifies design proposals of one building with one command.
- [Method](method.md) summarizes the certificate and the two modules.
- [Reproducing the results](reproduce.md) lists the commands for the datasets, the evaluation, the training, and the agentic study.
- [Python interface](api.md) documents the functions of the package.
- [Data and released files](data.md) describes the data sources, the terms of use, and the file formats.

## License

The source code and the trained model parameters are released under the MIT License. The StAnD benchmark is distributed by
its authors under the terms listed in [Data and released files](data.md).

## Citation

```bibtex
@article{wakjira2026safgno,
  title   = {Certified drift verification for agentic configuration of steel-building product families using a physics-informed graph neural operator with statically admissible force fields},
  author  = {Wakjira, Tadesse G. and Goshu, Hana L.},
  journal = {Under Review},
  year    = {2026}
}
```

The project page is available at [twakjira.github.io/SAF-GNO](https://twakjira.github.io/SAF-GNO/).

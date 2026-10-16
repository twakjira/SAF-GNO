# SAF-GNO

SAF-GNO is a physics-informed graph neural operator for the certified drift verification of steel frames in agentic
configuration. The model generates a displacement space and exactly equilibrated member force fields. The guaranteed
Prager–Synge bounds of the resulting fields enclose the drift response from below and above. A decision is certified
only when the interval excludes the serviceability limit. Therefore, each certified decision is correct for the linear
elastic frame model.

![Architecture of SAF-GNO](https://twakjira.github.io/SAF-GNO/assets/fig_architecture.jpg)

The code and the trained model parameters will be released in the [repository](https://github.com/twakjira/SAF-GNO) on
acceptance. This manual describes the [installation](installation.md), the [verification tools](tools.md), the
[evaluation](evaluation.md), and the [case study](case-study.md). The results are summarized on the
[project page](https://twakjira.github.io/SAF-GNO/).

## License

The code and the trained model parameters are licensed under the MIT License. The frames of the
[StAnD benchmark](https://github.com/zurutech/stand) are distributed under CC BY 4.0, and the generator of the benchmark
under the Apache License 2.0.

## Citation

```bibtex
@article{wakjira2026safgno,
  title   = {Certified drift verification for agentic configuration of
             steel-building product families using a physics-informed graph
             neural operator with statically admissible force fields},
  author  = {Wakjira, Tadesse G. and Goshu, Hana L.},
  journal = {Under Review},
  year    = {2026}
}
```

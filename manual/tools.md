# Verification tools

The command `verify` checks design proposals of one building variant of the case study against the drift limit. The
option `--brief` selects the variant, and `--count` sets the number of proposals.

```bash
python -m safgno verify --brief 57000 --count 2
```

```text
call tool decision     lower     upper     level
   0   T1     pass    0.0924    0.4539         0
   0   T2     pass    0.1517    0.3168         4
   0   T0     pass    0.2313    0.2313    direct
   1   T1     pass    0.1024    0.5837         0
   1   T2     pass    0.1309    0.4465         0
   1   T0     pass    0.2788    0.2788    direct
```

The columns `lower` and `upper` enclose the governing amplified drift ratio divided by the limit of 1/500. A decision is
certified when the interval lies on one side of 1. Otherwise, the bounds are evaluated again after 4 and 16 Krylov
iterations, followed by the direct solution. The column `level` contains the number of iterations at the decision. The
last digits depend on the device and the number of threads.

| Tool | Description |
|---|---|
| `T0` | Direct tool with a sparse direct solution |
| `T1` | Certified tool with SAF-GNO |
| `T2` | Classical certified tool without the learned components |
| `T3` | Uncertified prediction of the trained model |
| `T4` | `T3` with a conformal error bound and escalation to the direct solution |
| `T5` | Uncertified midpoint of the interval of `T1` before any iteration |

## Use from Python

```python
import safgno

brief = next(b for b in safgno.briefs() if b["seed"] == 57000)
groups = len(brief["config"]["columns"])
design = {"columns": [8] * groups, "girders_x": [8] * groups, "girders_y": [8] * groups}

tool = safgno.verifier("T1")
result = tool.check(safgno.configuration(brief, design))
print(result["passes"], result["ratio"], result["stage"])
```

The example prints the decision, the interval, and the level. A design contains the section index of the columns and of
the girders in both directions for each group of three stories, from 0 for the lightest section to 8 for the heaviest
section. The function `safgno.briefs` lists the 12 building variants, and `safgno.catalog` lists the sections. One tool
is used for all proposals of a building, since the fields of the previous calls are reused.

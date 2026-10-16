# Quick start

## Verify design proposals of one building

```bash
python -m safgno verify --brief 57000 --count 3
```

The command loads the building variant with the identifier 57000, takes the first three design proposals from the log of
the greedy agent, and checks every proposal against the drift limit with three tools. One row is printed for each call
of a tool.

```text
call tool decision     lower     upper     level
   0   T1     pass    0.0924    0.4539         0
   0   T2     pass    0.1518    0.3167         4
   0   T0     pass    0.2313    0.2313    direct
   1   T1     pass    0.1024    0.5837         0
   1   T2     pass    0.1310    0.4464         0
   1   T0     pass    0.2788    0.2788    direct
   2   T1     pass    0.1100    0.6540         0
   2   T2     pass    0.1036    0.5303         0
   2   T0     pass    0.3031    0.3031    direct
```

| Column | Meaning |
|---|---|
| `call` | Index of the design proposal in the log |
| `tool` | Verification tool (see the table of tools below) |
| `decision` | `pass` for a design within the drift limit of rule SV1, `fail` for a design exceeding the limit |
| `lower`, `upper` | Interval of the governing amplified drift ratio divided by the limit of 1/500 |
| `level` | Certification level: 0 for the enclosure before any iteration, 4 or 16 for the number of Krylov iterations, `escalated` for the direct solution after 16 iterations, and `direct` for the direct tool |

The exact ratio of the direct tool lies inside the interval of each certified tool. A certified tool reports a decision only
when the interval lies on one side of 1. The last digits of the intervals can differ between devices and numbers of threads.

## Options

| Option | Default | Meaning |
|---|---|---|
| `--brief` | 57000 | Identifier of the building variant |
| `--count` | 4 | Number of logged proposals |
| `--tools` | `T1,T2,T0` | Tools, separated by commas |
| `--seed` | 17 | Random seed of the trained model (17, 29, 43, 53, or 71) |
| `--device` | `cpu` | Device of the learned model and the certified refinement |
| `--threads` | 8 | Number of CPU threads |

## Building variants

The product family of the agentic study has 12 building variants, namely six variants with wide plans and six slender
variants.

| Identifier | Class | Bays in x | Bays in y | Stories |
|---|---|---:|---:|---:|
| 55000 | Wide | 13 | 8 | 21 |
| 55001 | Wide | 11 | 9 | 21 |
| 55003 | Wide | 14 | 11 | 15 |
| 55004 | Wide | 15 | 12 | 13 |
| 55005 | Wide | 10 | 10 | 21 |
| 55006 | Wide | 15 | 8 | 13 |
| 57000 | Slender | 6 | 4 | 17 |
| 57001 | Slender | 9 | 5 | 14 |
| 57003 | Slender | 7 | 5 | 24 |
| 57004 | Slender | 8 | 2 | 24 |
| 57005 | Slender | 8 | 4 | 14 |
| 57006 | Slender | 6 | 3 | 19 |

## Design variables

A design assigns one column section and two girder sections to every group of three stories, counted from the base. Each
section is an index from 0 (lightest) to 8 (heaviest) in the catalog of nine square welded box columns and nine welded
I-section girders.

| Variable | Meaning |
|---|---|
| `columns` | Column section index of each group |
| `girders_x` | Section index of the girders spanning in x for each group |
| `girders_y` | Section index of the girders spanning in y for each group |

## Verification tools

| Tool | Description | Evidence |
|---|---|---|
| `T0` | Sparse direct solution with CHOLMOD and a reused symbolic factorization | Exact |
| `T1` | Certified tool with SAF-GNO, with stored fields of previous calls and reused learned spaces | Certified |
| `T2` | Classical certified tool, identical to `T1` without the learned components | Certified |
| `T3` | Primal Galerkin prediction of the same learned model without the certificate | Estimate |
| `T4` | `T3` with a split conformal error bound at 95% coverage and escalation to the direct solution | Conformal |
| `T5` | Midpoint of the interval of `T1` before any iteration, without the certificate | Midpoint |

## Use from Python

```python
import safgno

brief = next(b for b in safgno.briefs() if b["seed"] == 57000)
groups = len(brief["config"]["columns"])
design = {"columns": [8] * groups, "girders_x": [8] * groups, "girders_y": [8] * groups}
config = safgno.configuration(brief, design)

tool = safgno.verifier("T1")
result = tool.check(config)
print(result["passes"], result["ratio"], result["stage"])
```

`safgno.verifier` creates one tool, and `check` verifies one design. A tool keeps the fields of the previous eight calls on
the same building layout. Therefore, one tool is used for all proposals of a configuration loop. The same example is
available as `examples/verify_design.py`.

| Field of the result | Meaning |
|---|---|
| `passes` | `True` for a design within the drift limit |
| `ratio` | Lower and upper value of the governing amplified drift ratio divided by the limit |
| `stage` | Certification level, as in the column `level` above |
| `evidence` | `exact`, `certified`, `estimate`, `conformal`, or `midpoint` |
| `escalated` | `True` when the call was escalated to the direct solution |
| `mass` | Steel mass of the design in kg |
| `seconds` | Time of the call without the assembly of the frame model |

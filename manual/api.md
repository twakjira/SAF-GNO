# Python interface

The package `safgno` is importable after the installation in editable mode. The trained model parameters and the
registries are read from the folder `release`.

## safgno.verifier

```python
safgno.verifier(tool="T1", seed=17, device="cpu", memory=8, reuse=True)
```

Creates one verification tool. `tool` is one of `T0` to `T5` (see [Quick start](quickstart.md)), `seed` selects the
trained model, and `device` is the device of the learned model and the certified refinement. `memory` is the number of
previous calls with stored fields, and `reuse` keeps the learned spaces of the first call on a building layout for the
later calls.

Every tool has the method `check(config)`, which verifies one design against the drift limit of rule SV1.

```python
result = tool.check(config)
```

| Field | Meaning |
|---|---|
| `passes` | `True` for a design within the limit |
| `ratio` | Lower and upper value of the governing amplified drift ratio divided by the limit of 1/500 |
| `stage` | Certification level: 0, 4, or 16 iterations, `escalated`, or `direct` |
| `evidence` | `exact`, `certified`, `estimate`, `conformal`, or `midpoint` |
| `escalated` | `True` when the call was escalated to the direct solution |
| `seconds` | Time of the call without the assembly of the frame model |
| `timer` | Times of the parts of the call |
| `mass` | Steel mass of the design in kg |
| `equilibrium` | Largest relative equilibrium residual of the force field (certified tools) |
| `warm` | Number of previous calls with stored fields used in the call (certified tools) |

For the tools `T0`, `T1`, and `T2`, the decision equals the decision of the direct solution of the same model, and the
exact ratio lies inside the interval.

## safgno.briefs

```python
safgno.briefs()
```

Lists the 12 building variants of the agentic study. Each entry has the identifier `seed`, the class `class`, and the
configuration `config` with the bay widths, the story heights, the loads, and the section indices.

## safgno.configuration

```python
safgno.configuration(brief, design)
```

Combines a building variant with a design. `design` maps `columns`, `girders_x`, and `girders_y` to one section index
from 0 to 8 for each group of three stories. The output is the configuration passed to `check`.

## safgno.proposals

```python
safgno.proposals(brief, stage="A", source=None)
```

Lists the logged calls of one building variant in one stage of the configuration (`A`, `C5`, or `C3`). Each call has the
proposed `design`, the decision `passes`, and the interval `ratio` of the tool of the run. The default log is the run
of the greedy agent with the direct tool, and `source` names the file of another run.

## safgno.sample

```python
safgno.sample(seed, size="agent")
```

Generates the configuration of a building of the product family from a random seed. `size` is `agent` for a wide plan
and `slender` for a slender plan.

## safgno.catalog and safgno.knowledge

```python
safgno.catalog()
safgno.knowledge()
```

`catalog` lists the material, the platform modules, and the nine column and nine girder sections. `knowledge` gives the
complete knowledge base with the entries `catalog`, `rules`, `provisions`, and `tool_contract`.

## Constants

| Name | Content |
|---|---|
| `safgno.TOOLS` | Identifiers and descriptions of the six tools |
| `safgno.SEEDS` | Random seeds of the trained models (17, 29, 43, 53, 71) |
| `safgno.ROOT` | Folder of the release |

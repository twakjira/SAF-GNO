# Reproducing the results

Every command below is run from the folder `release` with the environment of [Installation](installation.md). The trained
model parameters in `models` allow the evaluation and the agentic study to be repeated without training.

## 1. Datasets

| Dataset | Source | Preparation |
|---|---|---|
| StAnD frames | [StAnD benchmark](https://github.com/zurutech/stand) | Retrieved from the public archive with `python -m safgno download` |
| Steel frame family | Generator of this study | Generated from the random seeds in the registries, without a download |

```bash
for split in train validation test transfer-medium transfer-large; do
  python -m safgno download --split $split
done
```

The command retrieves the registered frames of a dataset from the public archive with range requests, compares the SHA-256
hash of every frame with the registry, and stores the frames in `data/raw`. The five datasets contain 48 training,
12 validation, 193 test, 32 medium transfer, and 16 large transfer frames. The option `--limit` restricts the retrieval to
the first frames of a dataset.

## 2. Evaluation on the test datasets

```bash
for i in 0 1 2 3 4 5 6 7 8 9; do
  python -m safgno evaluate --dataset stand --split test --shard $i/10 --out results/evaluation/stand_test
done
python -m safgno summarize --folder results/evaluation/stand_test --out results/evaluation/stand_test.json
```

`evaluate` applies SAF-GNO with the five random seeds to every structure of a dataset at budgets of 0, 1, 2, 4, 8, and 16
Krylov iterations. Each shard is an independent process, and an interrupted shard continues from its output file.

| Option | Default | Meaning |
|---|---|---|
| `--dataset` | required | `stand` or `family` |
| `--split` | `test` | `test`, `transfer-medium`, or `transfer-large` for the StAnD frames, and `test` or `large` for the steel frame family |
| `--shard` | `0/1` | Index and number of the shards |
| `--methods` | `models/methods_<dataset>.json` | File listing the model parameters |
| `--ladder` | by dataset | Iteration budgets, with a budget of 32 iterations added for the transfer and large datasets |
| `--device` | `cpu` | Device of the evaluation |
| `--threads` | 6 | Number of CPU threads |
| `--out` | required | Output folder |

`summarize` computes the statistics of an evaluation folder. For the transfer and large datasets, the options
`--penalty 64 --transfer` are added, since an escalated assessment is counted as twice the largest budget.

| Field of the summary | Meaning |
|---|---|
| `structures`, `dof` | Number of structures, with the minimum, median, and maximum number of free degrees of freedom |
| `methods.ours.kappa_mean`, `kappa_sd` | Mean number of Krylov iterations required for certification, mean and standard deviation over the seeds |
| `methods.ours.correct_mean` | Mean number of correctly certified assessments after each budget |
| `methods.ours.whole_mean` | Number of fully certified structures after each budget |
| `methods.ours.wrong_total` | Number of incorrect certified classifications over all seeds and budgets |

The label `ours` denotes SAF-GNO in the files.

## 3. Training

```bash
python -m safgno train --stage 1 --dataset family --seed 17 --device cuda:0
python -m safgno train --stage 2 --dataset family --seed 17 --device cuda:0
```

Stage 1 trains the graph neural operator trunk for 400 epochs over the StAnD training frames or 150 epochs over the family
training buildings, and stores the trunk in `results/stage1/<dataset>/agno_s<seed>`. Stage 2 reads the trunk of the
same seed and trains the trunk with both modules jointly for 3,600 updates. The parameters are written to
`results/stage2/<dataset>/agnoAL_s<seed>`, or to the folder given by `--out`. The five random seeds of this study are 17,
29, 43, 53, and 71.

A methods file lists the parameters of one model for each seed. The entry of a retrained model has the form below, and the
file is passed to `evaluate` with `--methods`.

```json
{
 "ours@s17": {
  "backbone": "agno",
  "seed": 17,
  "path": "results/stage2/family/agnoAL_s17/agnoAL_r7c_terminal.pt",
  "W": "A",
  "lift": "L",
  "heads": {
   "A": "results/stage2/family/agnoAL_s17/agnoAL_head_A.pt",
   "L": "results/stage2/family/agnoAL_s17/agnoAL_head_L.pt"
  }
 }
}
```

## 4. Agentic configuration

```bash
python -m safgno agent --agent greedy --tool T1
python -m safgno agent --agent llm --tool T1 --setting margins --seed 1
```

One run configures the 12 building variants with the full catalog (stage A), selects the platform section sets, and
configures every variant again within the platform sets of five and three sections (stages C5 and C3). The run is written
to `results/agent/run_<agent>_<tool>_<setting>_s<seed>.json` with the design, the response, and the reference
classification of every call. An interrupted run continues from its file.

| Option | Default | Meaning |
|---|---|---|
| `--agent` | `greedy` | `greedy` or `llm` |
| `--tool` | `T1` | Verification tool, `T0` to `T5` (see [Quick start](quickstart.md)), with `T5` available for the greedy agent |
| `--setting` | `none` | `none` for the greedy agent; for the LLM agent, `margins` for responses with the governing ratio interval, `binary` for responses with the status only, and `thinking` for the reasoning mode |
| `--seed` | 0 | Sampling seed of the LLM agent (1, 2, or 3 in this study) |
| `--model-seed` | 17 | Random seed of the trained model |
| `--threads` | 4 | Number of CPU threads |

The LLM agent sends its requests to a chat completions endpoint at `http://localhost:8011/v1/chat/completions`. In this
study, the endpoint served the open-weight model Qwen3.8-Flash-Next with SGLang. The replies are stored by request in
`results/agent/llm_cache`. The log of the greedy agent with the direct tool `T0` is included in the release as
`results/agent/run_greedy_T0_none_s0.json`.

## 5. Replays of the certified tools

```bash
python -m safgno replay --tools T0,T2,T1r --out results/replay/cpu.json
python -m safgno replay --tools T2,T1r --device cuda --out results/replay/gpu.json
```

A replay repeats the verification of the logged proposals with several tools on the same designs, and records the
decision, the interval, the certification level, and the time of every call. The certification levels and the times of
the certified tools in the manuscript were obtained from replays on an idle machine with eight threads.

| Option | Default | Meaning |
|---|---|---|
| `--tools` | `T0,T2,T1` | Tools, separated by commas; `T1r` denotes `T1` with the reuse of the learned spaces, as reported in the manuscript, whereas `T1` generates the learned spaces at every call |
| `--memory` | 8 | Number of previous calls with stored fields |
| `--stages` | `A,C5,C3` | Stages of the configuration |
| `--briefs` | all | Identifiers of the building variants, separated by commas |
| `--limit` | 0 | Number of calls of each stage and variant, with 0 for all calls |
| `--source` | log of the greedy agent with `T0` | Log with the proposals |
| `--device` | `cpu` | Device of the certified tools |
| `--threads` | 8 | Number of CPU threads |
| `--out` | required | Output file |

Every record of the output file contains the stage, the index of the call, the reference classification, and one entry
for each tool with the fields `passes`, `ratio`, `stage`, `escalated`, `seconds`, and `levels`. The field `levels` lists
the interval of the certified tool at every level of the call.

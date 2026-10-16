# Case study

## Agentic configuration

```bash
python -m safgno agent --agent greedy --tool T1
python -m safgno agent --agent llm --tool T1 --setting margins --seed 1
```

One run configures the 12 building variants with the full catalog, followed by platform sets of five and three sections.
The designs and the responses of the tool are written to `results/agent`.

The LLM agent requires a chat completions endpoint at `http://localhost:8011/v1/chat/completions`. In this study, the
endpoint served Qwen3.8-Flash-Next with SGLang. The option `--setting` selects responses with the ratio interval
(`margins`), responses with the status only (`binary`), or the reasoning mode (`thinking`). The knowledge base of the
agents is available through `safgno.knowledge()`.

## Re-evaluation of the logged proposals

```bash
python -m safgno replay --tools T0,T2,T1r --out results/replay/cpu.json
```

The command applies the tools to the logged proposals of the greedy agent. The output file contains the decision, the
interval, the level, and the time of each call. The name `T1r` denotes `T1` with reused learned spaces, as reported in
the paper.

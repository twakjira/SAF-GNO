# Evaluation

## Datasets

The steel frame family is generated from the released random seeds. The StAnD frames are retrieved from the public
archive of the [StAnD benchmark](https://github.com/zurutech/stand).

```bash
python -m safgno download --split test
```

The other values of `--split` are `train`, `validation`, `transfer-medium`, and `transfer-large`.

## Test datasets

```bash
python -m safgno evaluate --dataset stand --split test --out results/stand_test
python -m safgno summarize --folder results/stand_test --out results/stand_test.json
```

The first command applies SAF-GNO with five random seeds to each structure, and the second command computes the
statistics. In the summary, `kappa_mean` is the mean number of Krylov iterations required for certification, and
`wrong_total` is the number of incorrect certified classifications. The steel frame family is selected with
`--dataset family`, and `--shard 0/10` evaluates the first of ten parts. For the larger structures (`transfer-medium`,
`transfer-large`, and `large`), the options `--penalty 64` and `--transfer` are added to `summarize`.

## Training

```bash
python -m safgno train --stage 1 --dataset family --seed 17 --device cuda:0
python -m safgno train --stage 2 --dataset family --seed 17 --device cuda:0
```

The first stage trains the graph neural operator backbone, and the second stage trains the backbone jointly with both
modules. A retrained model is evaluated with the option `--methods` of `evaluate` and a file in the form of
`models/methods_family.json`.

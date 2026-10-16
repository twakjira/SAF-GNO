# Installation

## Requirements

- Linux with Python 3.13. The code was tested with the package versions in `requirements.txt`.
- The SuiteSparse library for the sparse Cholesky factorization (CHOLMOD) used through scikit-sparse.
- A GPU is optional. All commands run on a CPU, and the certified tools accept `--device cuda`.

## Install the package

Start from the folder `SAF-GNO/release` of a local copy of the repository.

```bash
cd SAF-GNO/release
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install -e .
```

The package is installed in editable mode, since the tools read the trained model parameters from the folder `models` of
the release. SuiteSparse is installed before scikit-sparse, for instance with `sudo apt install libsuitesparse-dev` or
`conda install -c conda-forge suitesparse`. Install the PyTorch build that matches the CUDA version of the machine, following
the instructions at [pytorch.org](https://pytorch.org/get-started/locally/), if the default build does not match.

## Check the installation

```bash
python -m safgno --help
python -m pytest tests
```

The first command lists the commands of the package. The tests verify one design of a building variant with the direct
tool and with both certified tools, and compare the certified intervals with the direct solution.

## Folder layout

```text
SAF-GNO/
  release/
    safgno/        verification tools and the python -m safgno command
    models/        trained parameters of SAF-GNO and settings of the certified refinement
    research/      certified refinement, modules, agents, evaluation, and training
    src/           frame mechanics, graph neural operator trunk, and baseline models
    vendor/        generator and configurations of the StAnD benchmark
    data/          registries of the datasets, with the downloaded StAnD frames in data/raw
    results/       logged proposals of the greedy agent and outputs of the commands
    examples/      verification of one design from Python
    tests/         tests of the package
    scripts/       retrieval of the StAnD frames from the public archive
```

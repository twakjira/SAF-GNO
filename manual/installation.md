# Installation

The code was tested on Linux with Python 3.13, and a GPU is optional. The SuiteSparse library is installed first, for
instance with `sudo apt install libsuitesparse-dev`.

```bash
cd SAF-GNO/release
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install -e .
```

The tests compare the certified intervals of one design with the direct solution.

```bash
python -m pytest tests
```

All commands of this manual are run from the folder `release`. The options of a command are listed with
`python -m safgno COMMAND --help`.

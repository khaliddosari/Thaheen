"""Run a Jupyter notebook on a Modal GPU from the terminal.

Cell output streams to your terminal while the notebook runs, and the executed copy
(outputs and plots included) is saved next to the original as <name>.executed.ipynb.

One-time setup:
    pip install modal
    modal setup

Run from the repo root:
    modal run run_on_modal.py
    modal run run_on_modal.py --gpu L4
    modal run run_on_modal.py --notebook Examples/Another_Notebook.ipynb
"""

from pathlib import Path

import modal

DEFAULT_NOTEBOOK = "Examples/SSL_PreText_Rotation_with_Exercise.ipynb"
DEFAULT_GPU = "T4"

image = (
    modal.Image.debian_slim(python_version="3.11")
    # Everything the notebook imports, plus papermill + ipykernel to execute it.
    .uv_pip_install(
        "torch==2.8.0",
        "torchvision==0.23.0",
        "matplotlib",
        "tqdm",
        "kagglehub",
        "papermill",
        "ipykernel",
    )
    # Keep dataset and pretrained-weight downloads on the volume so reruns skip them.
    .env({"KAGGLEHUB_CACHE": "/cache/kagglehub", "TORCH_HOME": "/cache/torch"})
)

app = modal.App("notebook-runner", image=image)
cache = modal.Volume.from_name("notebook-runner-cache", create_if_missing=True)


@app.function(gpu=DEFAULT_GPU, cpu=4, memory=8192, timeout=2 * 60 * 60, volumes={"/cache": cache})
def run_notebook(source: bytes, filename: str) -> tuple[bytes | None, str | None]:
    import sys

    import papermill as pm
    import torch

    # Fail fast rather than silently training on the CPU.
    if not torch.cuda.is_available():
        raise RuntimeError("CUDA is not available in the container")
    print(f"Running {filename} on {torch.cuda.get_device_name(0)}", flush=True)

    workdir = Path("/root/work")
    workdir.mkdir(exist_ok=True)
    src = workdir / filename
    dst = workdir / f"executed-{filename}"
    src.write_bytes(source)

    error = None
    try:
        pm.execute_notebook(
            str(src),
            str(dst),
            kernel_name="python3",
            cwd=str(workdir),
            progress_bar=False,
            stdout_file=sys.stdout,
            stderr_file=sys.stderr,
            coalesce_streams=True,  # collapse tqdm's \r updates so the saved notebook stays small
        )
    except Exception as e:  # still return the partially executed notebook
        error = f"{type(e).__name__}: {e}"
    cache.commit()

    return (dst.read_bytes() if dst.exists() else None), error


@app.local_entrypoint()
def main(notebook: str = DEFAULT_NOTEBOOK, gpu: str = DEFAULT_GPU):
    src = Path(notebook)
    executed, error = run_notebook.with_options(gpu=gpu).remote(src.read_bytes(), src.name)

    if executed:
        out = src.with_name(f"{src.stem}.executed.ipynb")
        out.write_bytes(executed)
        print(f"\nSaved executed notebook to {out}")
    if error:
        raise SystemExit(f"\nNotebook failed: {error}")

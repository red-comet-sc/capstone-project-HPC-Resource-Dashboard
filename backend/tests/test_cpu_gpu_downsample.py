# backend/tests/test_cpu_gpu_downsample.py

import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

import pytest
from app.routers.cpu import _downsample_uniform as cpu_downsample
from app.routers.gpu import _downsample_uniform as gpu_downsample
from app.routers.per_gpu import _downsample_uniform as per_gpu_downsample


def _make_points(n: int) -> list[dict]:
    return [{"observed_at": i, "value": i} for i in range(n)]


# ... original happy-case tests remain unchanged ...


def test_downsample_with_empty_list_returns_empty():
    """Sad case: Downsampling should not fail when input is empty."""
    for fn in (cpu_downsample, gpu_downsample, per_gpu_downsample):
        out = fn([], max_points=100)
        assert out == []


def test_downsample_with_none_input_is_handled_gracefully():
    """
    Sad case: If None is passed instead of a list, the function should raise a clear exception.
    Depending on your implementation, this may be ValueError or TypeError.
    """
    for fn in (cpu_downsample, gpu_downsample, per_gpu_downsample):
        with pytest.raises((TypeError, ValueError)):
            fn(None, max_points=100)  # type: ignore[arg-type]


def test_downsample_ignores_points_without_observed_at():
    """
    Sad case: Some points may be malformed (missing required 'observed_at' field).
    The function should either:
      - filter out invalid points, OR
      - raise a predictable exception (e.g., KeyError).

    Modify the assertions below based on your actual implementation.
    """
    data = [
        {"observed_at": 1, "value": 1},
        {"value": 2},                    # malformed point
        {"observed_at": 3, "value": 3},
    ]

    for fn in (cpu_downsample, gpu_downsample, per_gpu_downsample):
        out = fn(data, max_points=10)
        # If your implementation raises an exception, replace this
        # test body with: `with pytest.raises(KeyError): fn(data, ...)`
        assert out[0]["observed_at"] == 1
        assert out[-1]["observed_at"] == 3

"""Web display contracts. All inputs are in memory; no model or tools are invoked."""

from types import SimpleNamespace

import pytest

from app.code_agent.security.permissions import PermissionRequest
from app.web.server import _present_executor_output


@pytest.mark.parametrize("total", [0, 1, 30, 44])
def test_trace_count_before_preview_limit(total):
    result = _present_executor_output({"executor_trace_list": [{"name": "read_file"}] * total})
    assert result["executorToolCount"] == total
    assert len(result["toolTrace"]) == min(total, 30)


def test_written_files_require_a_tool_acknowledgement():
    def msg(kind, tool, content):
        return SimpleNamespace(type=kind, name=tool, content=content)

    ok = msg("tool", "write_file", "File written successfully to notes.md.")
    result = _present_executor_output(
        {
            "executor_messages": [
                ok,
                ok,
                msg("ai", "write_file", ok.content),
                msg("tool", "read_file", ok.content),
                msg("tool", "write_file", "Error: could not write"),
            ]
        }
    )
    assert result["writtenFiles"] == ["notes.md"]


def test_confirmation_preview_is_bounded_and_preserves_target():
    args = {"text": "a" * 400, "file_path": "b" * 250, "append": True}
    req = PermissionRequest("write_file", args, "confirm", False, "", "test")
    preview = req.to_payload("r", 30)["writePreview"]
    assert preview == {
        "target": "b" * 240,
        "targetClipped": True,
        "text": "a" * 200,
        "clipped": True,
        "append": True,
    }
    other = PermissionRequest("read_file", args, "confirm", False, "", "test")
    assert other.to_payload("r", 30)["writePreview"] is None

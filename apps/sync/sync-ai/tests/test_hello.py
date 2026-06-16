"""Hello unit test module."""

from sync_ai.hello import hello


def test_hello():
    """Test the hello function."""
    assert hello() == "Hello sync-ai"

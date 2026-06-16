"""Hello unit test module."""

from classroom_ai.hello import hello


def test_hello():
    """Test the hello function."""
    assert hello() == "Hello classroom-ai"

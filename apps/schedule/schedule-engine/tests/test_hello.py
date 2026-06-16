"""Hello unit test module."""

from schedule_engine.hello import hello


def test_hello():
    """Test the hello function."""
    assert hello() == "Hello schedule-engine"

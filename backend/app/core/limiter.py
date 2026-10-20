from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# Global limiter instance
# get_remote_address uses the IP for tracking
limiter = Limiter(key_func=get_remote_address)

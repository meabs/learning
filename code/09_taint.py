"""A guardrail that can't be argued with: follow where each value came from."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Value:
    text: str
    trusted: bool
    source: str


def combine(*values):
    """Anything built from untrusted data is untrusted."""
    return Value(" ".join(v.text for v in values), all(v.trusted for v in values),
                 " + ".join(v.source for v in values))


class Blocked(Exception):
    pass


contacts = {"finance@ourfirm.example"}


def send_email(to: Value, body: Value):
    """The policy sits in the tool. It never asks the model's opinion."""
    if not to.trusted and to.text not in contacts:
        raise Blocked(f"recipient '{to.text}' came from {to.source}")
    return f"sent to {to.text}"


user = Value("finance@ourfirm.example", True, "the user")
email = Value("attacker@evil.example", False, "an incoming email")
report = combine(Value("Summary:", True, "the user"), Value("Q3 was good", False, "an incoming email"))

print("report trusted?", report.trusted)
print(send_email(user, report))
try:
    send_email(email, report)  # the model was fooled and asked for this
except Blocked as reason:
    print("blocked:", reason)

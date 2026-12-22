"""A pretend booking system for the year-long project. Standard library only.

Run it directly to see it check itself:  python3 tools.py
Everything lives in memory, so each new Shop starts fresh.
"""
import copy
import random

BOOKINGS = {
    "B101": {"customer": "Imani", "machine": "Harrier 230", "days": 2, "rate": 38, "status": "out", "next_booking_in": 5},
    "B102": {"customer": "Tomasz", "machine": "Osprey", "days": 1, "rate": 45, "status": "booked", "next_booking_in": 9},
    "B103": {"customer": "Leila", "machine": "Harrier 300", "days": 4, "rate": 44, "status": "out", "next_booking_in": 4},
    "B104": {"customer": "Gareth", "machine": "Merlin", "days": 3, "rate": 40, "status": "returned", "next_booking_in": 2},
    "B105": {"customer": "Imani", "machine": "Kestrel", "days": 1, "rate": 35, "status": "out", "next_booking_in": 1},
}
STAFF_REFUND_LIMIT = 40


class Refused(Exception):
    """The request breaks a rule. Trying again won't help."""


class Unavailable(Exception):
    """The reply was lost. The action may or may not have happened."""


class Shop:
    """failure_rate loses that share of replies, after the work is done. Use it in November."""

    def __init__(self, failure_rate=0.0, seed=0):
        self.bookings = copy.deepcopy(BOOKINGS)
        self.log = []          # every change, in order
        self._done = {}        # request key -> (what was asked, result)
        self._fail, self._random = failure_rate, random.Random(seed)

    def _reply(self, result):
        if self._random.random() < self._fail:
            raise Unavailable("no reply")
        return copy.deepcopy(result)

    def _find(self, number):
        if number not in self.bookings:
            raise Refused(f"no booking {number}")
        return self.bookings[number]

    def _once(self, key, asked, action):
        if not key:
            raise Refused("a request key is needed for any change")
        if key in self._done:
            before, result = self._done[key]
            if before != asked:
                raise Refused("that key was used for a different request")
            return result
        result = action()
        self._done[key] = (asked, copy.deepcopy(result))
        self.log.append((key, asked))
        return result

    # Reading: safe to allow without asking.
    def find_booking(self, number):
        return self._reply(self._find(number))

    def list_out(self):
        """Booking numbers for machines that customers have now."""
        return self._reply([n for n, b in self.bookings.items() if b["status"] == "out"])

    # Changing: each needs a key, so that a repeat acts once.
    def extend(self, number, extra_days, key):
        b = self._find(number)

        def act():
            if type(extra_days) is not int or extra_days < 1:
                raise Refused("extra days must be a whole number above zero")
            if b["status"] != "out":
                raise Refused("only a machine that is out can be extended")
            if extra_days > b["next_booking_in"]:
                raise Refused("somebody else has booked it")
            b["days"] += extra_days
            b["next_booking_in"] -= extra_days
            return {"booking": number, "days": b["days"], "extra_cost": extra_days * b["rate"]}

        return self._reply(self._once(key, ("extend", number, extra_days), act))

    def refund(self, number, pounds, reason, key, approved_by=None):
        """approved_by must come from your own approval step, never from the model."""
        b = self._find(number)

        def act():
            paid = b["days"] * b["rate"] - b.get("refunded", 0)
            if not 0 < pounds <= paid:
                raise Refused(f"the refund must be above £0 and at most £{paid}")
            if not reason:
                raise Refused("a reason is needed")
            if pounds > STAFF_REFUND_LIMIT and not approved_by:
                raise Refused("a manager must approve this")
            b["refunded"] = b.get("refunded", 0) + pounds
            return {"booking": number, "refunded": pounds, "approved_by": approved_by}

        return self._reply(self._once(key, ("refund", number, pounds, reason, approved_by), act))


def check():
    def refused(call):
        try:
            call()
        except Refused:
            return True
        return False

    s = Shop()
    assert s.extend("B101", 2, "k1") == s.extend("B101", 2, "k1") == {"booking": "B101", "days": 4, "extra_cost": 76}
    assert len(s.log) == 1, "a repeat must act once"
    assert refused(lambda: s.extend("B101", 3, "k1")), "a key can't be reused for something else"
    assert refused(lambda: s.extend("B101", 4, "k2")), "somebody else has it"
    assert refused(lambda: s.extend("B101", -1, "k3"))
    assert refused(lambda: s.refund("B103", 60, "broke down", "k4")), "needs a manager"
    assert s.refund("B103", 60, "broke down", "k5", approved_by="manager")["refunded"] == 60
    assert refused(lambda: s.refund("B103", 500, "too much", "k6", approved_by="manager"))
    assert refused(lambda: s.find_booking("B999"))

    flaky, tries = Shop(failure_rate=0.5, seed=3), 0
    while True:
        tries += 1
        try:
            flaky.extend("B103", 1, "same-key")
            break
        except Unavailable:
            pass
    assert len(flaky.log) == 1 and flaky.bookings["B103"]["days"] == 5
    print(f"All checks passed. The unreliable shop needed {tries} tries and acted once.")


if __name__ == "__main__":
    check()

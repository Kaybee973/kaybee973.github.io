import unittest
from dataclasses import FrozenInstanceError
from unittest.mock import create_autospec

from review_desk import Desk, EscalationPolicy, Policy, Slots, Ticket, WaitPolicy


class ReviewTests(unittest.TestCase):
    def test_independent_and_shared_allowances(self):
        original = Slots(1)
        alias = original
        other = Slots(1)
        self.assertTrue(alias.take())
        self.assertFalse(original.take())
        self.assertEqual(original.remaining, 0)
        self.assertEqual(other.remaining, 1)

    def test_reject_invalid_configuration(self):
        for value in (-1, False, 2.5, "3"):
            with self.subTest(value=value):
                with self.assertRaises(ValueError):
                    Slots(value)
                with self.assertRaises(ValueError):
                    Ticket("T", value)
                with self.assertRaises(ValueError):
                    WaitPolicy(value)
        with self.assertRaises(ValueError):
            Ticket("  ", 2)

    def test_record_value_and_assignment(self):
        ticket = Ticket("A", 0)
        self.assertEqual(ticket, Ticket("A", 0))
        with self.assertRaises(FrozenInstanceError):
            ticket.minutes = 3

    def test_boundary_and_fallback(self):
        policy = EscalationPolicy(30, {"B"})
        desk = Desk(policy, Slots(2))
        cases = [Ticket("A", 29), Ticket("B", 4), Ticket("C", 30), Ticket("D", 31)]
        self.assertEqual([(desk.route(t), desk.slots.remaining) for t in cases],
                         [("routine", 2), ("review", 1), ("review", 0), ("defer", 0)])
        self.assertFalse(WaitPolicy(30).eligible(cases[1]))

    def test_shared_slots_are_consumed_only_by_eligible_tickets(self):
        policy = create_autospec(Policy, instance=True, spec_set=True)
        policy.eligible.side_effect = [False, True, True]
        slots = Slots(1)
        early = Desk(policy, slots)
        late = Desk(policy, slots)
        self.assertEqual(early.route(Ticket("A", 20)), "routine")
        self.assertEqual(late.route(Ticket("B", 0)), "review")
        self.assertEqual(early.route(Ticket("C", 0)), "defer")
        self.assertEqual(policy.eligible.call_count, 3)

    def test_policy_failure_preserves_allowance(self):
        policy = create_autospec(Policy, instance=True)
        policy.eligible.side_effect = ValueError("no decision")
        desk = Desk(policy, Slots(1))
        with self.assertRaises(ValueError):
            desk.route(Ticket("A", 4))
        self.assertEqual(desk.slots.remaining, 1)


if __name__ == "__main__":
    unittest.main()

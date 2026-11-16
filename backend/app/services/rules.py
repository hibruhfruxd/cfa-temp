import re


def parse_budget(raw: str | None) -> float:
    if not raw:
        return 0.0
    s = str(raw).lower()
    nums = [float(n.replace(",", "")) for n in re.findall(r"[\d,]+", s)]
    if not nums:
        return 0.0
    if "under" in s or "below" in s or "less" in s:
        return nums[0] - 1
    if len(nums) >= 2:
        return sum(nums[:2]) / 2
    return nums[0]


def is_within_30_days(raw: str | None) -> bool:
    if not raw:
        return False
    s = str(raw).lower()
    return "within 30" in s or "30 days" in s or "within 1 month" in s or "immediately" in s or "asap" in s


def is_yes(raw: str | None) -> bool:
    if not raw:
        return False
    return str(raw).strip().lower() in {"yes", "y", "true", "1"}


def is_no(raw: str | None) -> bool:
    if not raw:
        return False
    return str(raw).strip().lower() in {"no", "n", "false", "0"}


def _condition_holds(condition: dict, answers: dict) -> bool:
    question = str(condition.get("question", "")).strip().lower()
    operator = str(condition.get("operator", "")).strip().lower()
    value = str(condition.get("value", "")).strip().lower()
    answer = answers.get(question, "")

    if operator == "is at least":
        return parse_budget(answer) >= parse_budget(value)
    if operator == "is at most":
        return parse_budget(answer) <= parse_budget(value)
    if operator == "is within":
        return "30 days" in value and is_within_30_days(answer)
    if operator == "equals":
        if value == "yes":
            return is_yes(answer)
        if value == "no":
            return is_no(answer)
        return str(answer).strip().lower() == value
    if operator == "is between":
        nums = [float(n.replace(",", "")) for n in re.findall(r"[\d,]+", value)]
        if len(nums) >= 2:
            return nums[0] <= parse_budget(answer) <= nums[1]
        return False
    if operator == "is not":
        if value == "yes":
            return not is_yes(answer)
        if value == "no":
            return not is_no(answer)
        return str(answer).strip().lower() != value
    if operator == "contains":
        return value in str(answer).lower()
    return False


DEFAULT_RULES = [
    {
        "name": "Rule 1: Qualified",
        "priority": 1,
        "outcome": "qualified",
        "conditions": [
            {"join": "AND", "question": "q_budget", "operator": "is at least", "value": "30,000"},
            {"join": "AND", "question": "q_timeline", "operator": "is within", "value": "30 days"},
            {"join": "AND", "question": "q_need", "operator": "equals", "value": "Yes"},
        ],
    },
    {
        "name": "Rule 2: Review",
        "priority": 2,
        "outcome": "review",
        "conditions": [
            {"join": "AND", "question": "q_budget", "operator": "is between", "value": "10,000 - 29,999"},
        ],
    },
]


def evaluate(rules: list[dict] | None, answers: dict[str, str]) -> tuple[str, str | None]:
    """Evaluate rules in priority order. Returns (outcome, matched_rule_name).

    outcome ∈ {qualified, review, disqualified}; disqualified is the default when nothing matches.
    Conditions join with AND/OR; the first condition's join is ignored (it is the leading condition).
    """
    normalized = {str(k).strip().lower(): str(v) for k, v in (answers or {}).items()}
    active_rules = rules if rules else DEFAULT_RULES

    for rule in sorted(active_rules, key=lambda r: r.get("priority", 99)):
        conditions = rule.get("conditions") or []
        if not conditions:
            continue

        result: bool | None = None
        current_join = "AND"
        for index, condition in enumerate(conditions):
            holds = _condition_holds(condition, normalized)
            if index == 0:
                result = holds
                continue
            current_join = str(condition.get("join", "AND")).strip().upper()
            result = (result and holds) if current_join == "AND" else (result or holds)

        if result:
            return str(rule.get("outcome", "qualified")), rule.get("name")

    return "disqualified", None


def next_step_for(outcome: str) -> str:
    return {
        "qualified": "show_calendar",
        "review": "show_review_message",
    }.get(outcome, "show_not_a_fit")

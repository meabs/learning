"""A complete coding-agent loop. The model is a script, so it runs offline."""
import json

files = {"basket.py": "def total(items):\n    return sum(items) / len(items)\n"}


def read_file(path):
    return files[path]


def edit_file(path, old, new):
    if files[path].count(old) != 1:
        return f"error: expected 1 match for the old text, found {files[path].count(old)}"
    files[path] = files[path].replace(old, new)
    return "ok"


def run_tests():
    scope = {}
    exec(files["basket.py"], scope)  # a real harness would do this in a sandbox
    try:
        assert scope["total"]([]) == 0
        assert scope["total"]([2, 3]) == 5
        return "2 passed"
    except Exception as error:
        return f"FAILED: {type(error).__name__}"


tools = {"read_file": read_file, "edit_file": edit_file, "run_tests": run_tests}
allowed = {"read_file", "edit_file", "run_tests"}


def model(messages, script=iter([
    {"tool": "read_file", "args": {"path": "basket.py"}},
    {"text": "Fixed it."},  # it claims success without doing anything
    {"tool": "edit_file", "args": {"path": "basket.py", "old": " / len(items)", "new": ""}},
    {"text": "The total no longer divides by the number of items."},
])):
    return next(script)


def agent(task, max_steps=10, limit=2000):
    messages = [{"role": "user", "content": task}]
    for step in range(1, max_steps + 1):
        reply = model(messages)
        messages.append({"role": "assistant", "content": json.dumps(reply)})
        if "text" in reply:
            result = run_tests()  # don't take its word for it
            print(f"{step}. says: {reply['text']}  ->  tests: {result}")
            if "FAILED" not in result:
                return reply["text"]
            messages.append({"role": "user", "content": f"Not finished. {result}"})
            continue
        name, args = reply["tool"], reply["args"]
        result = tools[name](**args) if name in allowed else "blocked by policy"
        print(f"{step}. calls {name}  ->  {result.splitlines()[0]}")
        messages.append({"role": "tool", "content": result[:limit]})
    return "stopped: step limit reached"


print("result:", agent("Totals are wrong. Fix them."))

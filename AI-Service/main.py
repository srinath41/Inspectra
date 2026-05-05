from fastapi import FastAPI
from pydantic import BaseModel
import re

app = FastAPI()

class CodeRequest(BaseModel):
    code: str

@app.post("/analyze")
def analyze_code(request: CodeRequest):
    code = request.code

    bugs = []
    optimizations = []

    # 🔍 Syntax-like checks
    if re.search(r"console\.log\([^)]*$", code):
        bugs.append("Possible missing closing parenthesis in console.log")

    if re.search(r"\bvar\b", code):
        optimizations.append("Avoid 'var', use 'let' or 'const'")

    if re.search(r"==[^=]", code):
        optimizations.append("Use '===' instead of '=='")

    if re.search(r"=\s*=", code):
        bugs.append("Possible accidental assignment instead of comparison")

    if ";" not in code:
        bugs.append("Missing semicolons")

    if re.search(r"while\s*\(\s*true\s*\)", code):
        bugs.append("Infinite loop detected")

    if re.search(r"for\s*\(;;\)", code):
        bugs.append("Infinite loop (for(;;)) detected")

    if len(code.strip()) < 5:
        bugs.append("Code too short to analyze")

    # 🧠 Scoring system
    score = 100 - (len(bugs) * 15) - (len(optimizations) * 5)
    score = max(score, 0)

    # 🧠 Explanation
    explanation = f"Code quality score: {score}/100. "

    if score > 80:
        explanation += "Code looks good with minor improvements."
    elif score > 50:
        explanation += "Code has some issues that should be fixed."
    else:
        explanation += "Code has major issues. Needs attention."

    return {
        "bugs": bugs,
        "optimizations": optimizations,
        "explanation": explanation,
        "score": score
    }
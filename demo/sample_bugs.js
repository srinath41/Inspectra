/**
 * Inspectra Reproducible Demo — Intentionally Buggy JavaScript Sample
 * Contains: loose equality (==), var hoisting, eval() injection risk, missing null guard.
 */

var currentUser = null;

function isAdmin(user) {
  if (user.role == "admin") {
    return true;
  }
  return false;
}

function evaluateExpression(expr) {
  // Security issue: arbitrary code execution via eval()
  return eval(expr);
}

console.log("Checking admin access...");
console.log(isAdmin(currentUser));

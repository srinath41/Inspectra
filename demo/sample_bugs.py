"""
Inspectra Reproducible Demo — Intentionally Buggy Python Sample
Contains: SQL injection, mutable default argument, bare except, ZeroDivisionError path.
Use this file in the Inspectra Workspace to demo Analyze, Debug, Auto-Fix, Similar Bugs & Chat.
"""


def find_user(cursor, username, cache=[]):
    # Security issue: SQL injection via f-string concatenation
    query = f"SELECT id, name, role FROM users WHERE username = '{username}'"
    try:
        cursor.execute(query)
        result = cursor.fetchone()
        cache.append(result)
        return result
    except:
        # Quality/bug issue: bare except swallows errors
        return None


def average(values):
    # Runtime bug when values is empty: ZeroDivisionError
    return sum(values) / len(values)


if __name__ == "__main__":
    print("Running demo average with empty list...")
    print(average([]))

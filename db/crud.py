from db.session import get_db

def get_suggestions(query: str):
    conn = get_db()
    cur = conn.cursor()

    cur.execute(
        "SELECT id, text FROM suggestions WHERE text ILIKE %s ORDER BY text LIMIT 5",
        (f"{query}%",)
    )

    rows = cur.fetchall()
    cur.close()
    conn.close()

    return [{"id": r[0], "text": r[1]} for r in rows]

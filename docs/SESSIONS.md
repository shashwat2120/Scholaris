# Scholaris — How Login Sessions Work

A plain-language explanation of how the app remembers "you're logged in" between page loads, mapped to the actual files and live data in this project — not just theory.

---

## The simple explanation

HTTP requests are normally stateless — the server treats every request as a stranger by default, with no memory of the last one. So instead of "remembering" you the way a human would, the app does this:

1. **You log in** → the server creates a small record on its side containing "this is user #6, logged in as Alice."
2. **The server hands your browser a session ID** — a random, meaningless-looking string — stored in a cookie.
3. **Every request after that**, your browser automatically sends that cookie back.
4. **The server looks up that ID**, finds the matching session record, and says "oh, this is Alice" — without you having to log in again on every single page.

### Simple analogy

It's like checking into a hotel. You show ID once at the front desk (login), and they hand you a room key card (the cookie). You don't show your passport again every time you use the elevator — you just tap the card, and the hotel's system already knows who you are because of what's on that card.

---

## Each step, mapped to real files and live data

### Step 1 — "You log in → server creates a record"

**File:** [app/Http/Controllers/Auth/AuthenticatedSessionController.php](../app/Http/Controllers/Auth/AuthenticatedSessionController.php)
```php
public function store(LoginRequest $request): RedirectResponse
{
    $request->authenticate();
    $request->session()->regenerate();   // <- the record gets created here
    return redirect()->intended(route('dashboard', absolute: false));
}
```

**Where that record actually lives:** confirmed via `.env` — `SESSION_DRIVER=database` — so it's a real row in a `sessions` **table** in MySQL, not a file on disk. Queried it live and found real rows:
```
NqnLR59T8Zb0Mu6... | last_activity=2026-09-10 07:00
oS0scnRjSMC0Y8O... | last_activity=2026-09-10 07:00
```
That long string is the session ID — same concept as "user #6, logged in as Alice" from the simple explanation, just stored as a database row instead of a file.

### Step 2 — "Server hands your browser a cookie"

This part is Laravel's own framework code (`StartSession` middleware — not something written specifically for this app), but the cookie's actual name is configured in [config/session.php](../config/session.php):
```php
'cookie' => env('SESSION_COOKIE', Str::slug($appName).'-session'),
```
The real cookie name your browser stores is `scholaris-session`.

### Step 3 — "Every request sends the cookie back automatically"

This is just how browsers/HTTP work by default — no app file to point at, it's built into the browser.

### Step 4 — "Server looks up the ID and knows who you are"

Also framework-level (`Auth::user()` reads from the session automatically) — but the **result** of that lookup is used directly in this app's own code, e.g. in [app/Http/Middleware/EnsureAccountIsActive.php](../app/Http/Middleware/EnsureAccountIsActive.php):
```php
$user = $request->user();   // <- this IS step 4 - "oh, this is Alice"
```

---

## Bonus: where the session gets destroyed (force-logout)

Both a real logout ([AuthenticatedSessionController.php](../app/Http/Controllers/Auth/AuthenticatedSessionController.php)) and the account-suspension force-logout ([EnsureAccountIsActive.php](../app/Http/Middleware/EnsureAccountIsActive.php)) call the exact same three lines:

```php
Auth::guard('web')->logout();
$request->session()->invalidate();
$request->session()->regenerateToken();
```

That `invalidate()` call is what deletes the row from the `sessions` table — the "room key" from the analogy stops working immediately, on both a real logout and a mid-session suspension (e.g. an admin suspending an instructor while they're actively using the app).

---

### One-sentence summary

*A session is a server-side record (a database row here, not a file) that a random cookie ID points to; the cookie carries no actual data itself, only a lookup key — and deleting that record is what makes "logging out" or a mid-session suspension take effect instantly.*

# JazzHR Evaluation Bot

Automatically evaluates candidates in your JazzHR portal using Claude AI and posts structured feedback notes back to each applicant's profile.

## What it does

1. **Fetches** all active jobs and their applicants from JazzHR via the REST API
2. **Evaluates** each new candidate using Claude — scoring leadership potential, communication, experience, cultural fit, and more
3. **Posts** the evaluation as a note on the applicant's JazzHR profile (optional) and sets a star rating
4. **Tracks** every evaluation in a local SQLite database so candidates are never scored twice
5. **Repeats** automatically every 24 hours (configurable)

## Setup

### 1. Install dependencies

```bash
pip install -r jazzhr_bot/requirements.txt
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in:

| Variable | Required | Description |
|---|---|---|
| `JAZZHR_API_KEY` | Yes | Found in JazzHR → Settings → API |
| `ANTHROPIC_API_KEY` | Yes | Found at console.anthropic.com |
| `SCHEDULE_HOURS` | No | Evaluation interval in hours (default: 24) |
| `POST_NOTES_TO_JAZZHR` | No | Set `false` for a dry-run (default: true) |
| `EVAL_FOCUS_AREAS` | No | Comma-separated scoring criteria |

### 3. Get your JazzHR API key

1. Log in to JazzHR
2. Go to **Settings → Integrations → API**
3. Copy your API key into `.env`

## Usage

Run from the repository root (not inside `jazzhr_bot/`):

```bash
# Run once and exit
python -m jazzhr_bot.main --run-once

# Start the 24-hour scheduler (runs once immediately, then every 24h)
python -m jazzhr_bot.main

# Start the scheduler but wait for the first interval before running
python -m jazzhr_bot.main --no-immediate

# View recent evaluation results
python -m jazzhr_bot.main --report

# View run history
python -m jazzhr_bot.main --history
```

## Evaluation output

Each candidate receives a structured note in JazzHR like:

```
=== AI CANDIDATE EVALUATION (Heartley Leadership Academy) ===
Recommendation: YES  |  Score: 78/100  |  Stars: 4/5

Summary: Jane shows strong leadership experience and clear alignment with
academy values. Her background in nonprofit management is directly relevant.

Focus Area Scores:
  • Leadership Potential: 8/10
  • Communication Skills: 9/10
  • Relevant Experience: 7/10
  • Cultural Fit: 8/10
  • Growth Mindset: 7/10

Key Strengths:
  + 5+ years managing cross-functional teams
  + Clear, compelling cover letter

Concerns / Gaps:
  - Limited formal coaching certification

Suggested Interview Questions:
  1. Describe a time you developed a team member's leadership skills.
  2. How do you approach feedback conversations?
```

## Running continuously (production)

Use a process manager to keep the bot alive:

**With `nohup`:**
```bash
nohup python -m jazzhr_bot.main > jazzhr_bot.log 2>&1 &
```

**With `systemd`** (Linux servers):
```ini
[Unit]
Description=JazzHR Evaluation Bot

[Service]
WorkingDirectory=/path/to/heartleyleadershipacademy
ExecStart=/usr/bin/python3 -m jazzhr_bot.main
Restart=always

[Install]
WantedBy=multi-user.target
```

## Local data

Evaluations are stored in `jazzhr_evaluations.db` (SQLite). The bot never re-evaluates a candidate for the same job, so it's safe to restart or re-run at any time.

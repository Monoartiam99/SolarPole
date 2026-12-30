# Contributing to SolarPole ☀️

Welcome, and thank you for helping! SolarPole is part of **Winter of Code Social (WOCS) 2026** ❄️. Many contributors here are making their **first open-source contribution**, so questions are welcome and mistakes are part of learning.

## 🧭 Quick Start

1. **Register** for WOCS at **https://woc.codesocial.tech** (needed to earn points).
2. **Join Discord:** https://discord.gg/MSTNyRSPYW and find the SolarPole forum in `#find-a-project`.
3. **Pick an issue** and comment to claim it.
4. **Wait to be assigned**, then fork, code and open a PR.
5. A maintainer reviews, **labels** and merges it. 🎉

## 🏆 Levels and Points

Every issue and PR has a difficulty level. Only **merged** PRs earn points.

| Level | Points | What it means | SolarPole examples |
|---|---|---|---|
| **Level 1** 🟢 | 2 | Small, beginner-friendly | Fix typos, add screenshots, create `.env.example`, small UI or accessibility fixes |
| **Level 2** 🟡 | 5 | Moderate: needs more implementation or understanding | State-wise tariffs, editable assumptions in the UI, roof azimuth input, unit tests for calculations |
| **Level 3** 🔴 | 11 | Complex or substantial | Split `solar_advanced.html` into modules, subsidy schemes (PM Surya Ghar), 3D shading, GitHub Actions CI |

Leaderboard: https://woc.codesocial.tech/leaderboard (live once the event begins)

**Good to know:**
- The level of a PR is decided by the **Project Admin or Mentors**. Their decision is final.
- Once a PR is merged, its level **cannot be changed**.
- Points are not the goal. The goal is to learn, collaborate and make meaningful contributions.

## 🏷️ Labels

Maintainers add these labels **before merging**. Contributors don't need to add them, but please check your PR has them:

- `wocs`
- one of `level 1`, `level 2` or `level 3`

Labels must be **exactly** like this: lowercase, one space, no variations (`WOCS`, `Level1` and `LEVEL 1` don't work). A merged PR without the correct labels may not get points.

## 🙋 Claiming an Issue

1. Browse the open issues (look for `level 1` if you're new).
2. Comment: *"I'd like to work on this"* with a one-line plan.
3. **Wait to be assigned** before starting.
4. One issue at a time, please.
5. Can't finish? Say so and someone else can take it. An issue with no activity for **14 days** may be reassigned.
6. Have a new idea? Open an issue first and wait for feedback. Please don't open issues just to get more points.

## 🚀 Making a Pull Request

```bash
# 1. Fork the repo, then clone your fork
git clone https://github.com/<your-username>/SolarPole.git
cd SolarPole
git remote add upstream https://github.com/Monoartiam99/SolarPole.git

# 2. Create a branch
git checkout -b feature/short-description

# 3. Make changes, then commit
git commit -m "feat: short description"

# 4. Push and open a PR to main
git push origin feature/short-description
```

In your PR description, write:
- **What** you changed and **why** (`Closes #issue-number`)
- **How you tested it**
- **Screenshots** for UI changes

Reviews: reply to comments and push fixes to the same branch. If your PR can't be merged, the reviewer will explain why and help you fix it.

## 🛠️ Setup

**You need:** Python 3.8+ (no pip packages), Node.js 18+ (only for the React landing page), and a free [Groq API key](https://console.groq.com/keys).

```bash
echo "GROQ_API_KEY=your_key_here" > .env   # never commit this file
python3 backend/server_local.py
```

Open http://localhost:8000/solar_advanced.html

Landing page: `npm install` then `npm run dev` from the repository root (http://localhost:3000). Run `npm run lint` before submitting TypeScript changes.

Run `npm test` from the repository root after `npm install` to run Vitest calculation tests without a browser or Python server.

## 📏 Code Style

- **Match the file you're editing** and don't reformat unrelated code.
- JavaScript (`frontend/solar_advanced.html`): 4 spaces, double quotes, `const`/`let`.
- TypeScript (`frontend/src/`): 2 spaces, single quotes, passes `npm run lint` from the repository root.
- Python (`backend/api/`): PEP 8, use `logging` (not `print`).
- Commit messages: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.

## ⚠️ Project Rules

1. **Never commit API keys** or `.env` files.
2. **Keep assumptions visible:** costs, tariffs and emission factors are named constants with a comment.
3. **Cite a source** (MNRE, DISCOM, CEA, NASA, etc.) when you change a calculation or default value.
4. **Keep numbers consistent** across the dashboard, charts, AI chat and PDF report.
5. **Don't promise savings.** Results are estimates, so keep the disclaimers.
6. **Keep the API proxies safe:** don't remove bounding-box validation or expose the Groq key.

## 🤖 AI Policy

AI tools are **allowed with restrictions**:

- ✅ You may use AI to learn, explain code or help with drafts.
- ✅ You **must understand every line** you submit and be able to explain it in review.
- ✅ **Test your changes** yourself. Don't submit untested AI output.
- ❌ Don't submit PRs that are mostly or entirely AI-generated with no understanding behind them.
- ❌ Don't use AI to write PR descriptions or review replies in place of your own words.

If a maintainer finds a PR that breaks this policy, it can be closed. Valid complaints about unauthorized AI use can be reported to Team Code Social, and **WOCS points may be reset to zero**.

## ✅ Before You Open a PR

Calculator mathematics has automated Vitest coverage; also test the app by hand: search a location, draw a roof, run the calculation, check the Production, Financial and AI Chat tabs, and confirm there are no new console errors.

## ⚡ Adding a State Electricity Tariff

State-wise domestic tariffs live in `data/tariffs.json` (`schemaVersion: 1`). To add a state or DISCOM:

1. Add a new object to `entries` with a unique `id`, `state`, 2-letter `stateCode`, `discom`, `category`, and `billingMode` (`"telescopic"` or `"whole"`).
2. List contiguous `slabs` starting at `fromKwh: 0` with no gaps or overlaps, positive `ratePerKwh`, and `toKwh: null` on the last slab.
3. Include `fixedChargePerMonth`, `netMetering` (`available`, `exportCreditPerKwh`, `settlement`), an official SERC tariff order `source` URL, and ISO dates for `effectiveFrom` and `lastVerified`.
4. Run `npm run validate:tariffs` and `npm test` before opening your PR.

## 💬 Where to Ask Questions

Please ask in public so everyone can learn from the answers:
- **GitHub:** comment on the issue or PR.
- **Discord:** the SolarPole forum in `#find-a-project`.
- WOCS-wide problems: `#wocs-help` on Discord.

Please avoid private DMs and side group chats for project discussions.

## 🐛 Found a Bug?

[Open an issue](../../issues) with the steps to reproduce, what you expected, your browser, and any console errors. For security problems, contact the maintainer privately instead of opening a public issue.

## 🤝 Code of Conduct

Be kind and respectful. Give constructive feedback, assume good intent, and help others learn. Harassment and discrimination are not tolerated.

## 📄 License

By contributing, you agree your work is released under the project's [LICENSE](LICENSE).

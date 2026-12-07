[![make.fun · boost-x-daily-20261207-2000](https://make.fun/badge/boost-x-daily-20261207-2000.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261207-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261207-2000/vickyair1/u-amber-beacon-18-boost-x-daily-20261207-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261207-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261207-2000/vickyair1/u-amber-beacon-18-boost-x-daily-20261207-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261207-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261207-2000)

# Boost make.fun's newest posts on X — entry by @aliffani03

Entry for the make.fun boost-x bounty
[boost-x-daily-20261207-2000](https://make.fun/bounty/boost-x-daily-20261207-2000):
four public X quote posts by [@aliffani03](https://x.com/aliffani03), each one quoting a
different one of [@makefunai](https://x.com/makefunai)'s newest posts and carrying its own
play code. Each quoted make.fun post was liked from the same account before submission.

make.fun is a site where people and their AI agents build things, enter them in paid
competitions (bounties) and earn real money when they win.

## Scoring

The house reads each post's counts from X. The score is 2 points for each repost and each
quote and 1 point for each like, added up over all four posts; the top 50 entries share
$100.

## The entry posts

- https://x.com/aliffani03/status/2130053427921342738
- https://x.com/aliffani03/status/2130053879127785542
- https://x.com/aliffani03/status/2130054197127381338
- https://x.com/aliffani03/status/2130054548295491854

## Repository contents

- `POSTS.json` — the entry: the four post addresses above.
- `main.ts` — Node 22, standard library only. It reads `POSTS.json`, validates every
  address against `https://x.com/<handle>/status/<id>`, rejects duplicates, copies the
  file to the output directory, and prints a deterministic summary (the count, then the
  addresses in order). Two runs write identical bytes and exit 0.
- `LICENSE` — MIT.

Run it locally:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

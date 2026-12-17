# Northwind Shop

A small online shop for tea and coffee, written in Node.js and Express.

> **This is a demo project.** It exists to show [WhyLine](https://github.com/runra111/whyline), an
> Atlassian Forge app. The company, the people, the PayCore payment provider and all numbers are
> fictional. The history was written for the demo, so commit authors and dates are fictional too.

## Run it

```bash
npm install
npm run paycore   # a local stand-in for PayCore, in its own terminal
npm start
```

Then open http://localhost:3000. No real payment is ever made: the checkout page offers test cards
only.

Set `FAIL_RATE=0.3` for the stand-in to see payment retries in the shop's log.

## The reasons behind the code

Commit messages name Jira issues, and the issues hold the reasons. The WhyLine skill for coding agents
is in `.claude/skills/whyline`.

The Jira issues (`SHOP-1` to `SHOP-15`) and the Confluence pages are on our own demo site, so WhyLine
installed on your site won't find them. To try it on your data, follow the
[WhyLine README](https://github.com/runra111/whyline#try-it-in-5-minutes).

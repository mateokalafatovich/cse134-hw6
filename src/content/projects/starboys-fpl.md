---
title: Starboys FPL
summary: A season tracker for my Fantasy Premier League mini-league, with charts of every member's points.
date: 2026-09-10
tech: ["HTML", "CSS", "Node.js", "Chart.js", "Redis"]
repo: https://github.com/mateokalafatovich/starboys-fpl
---

## Motivation
Every week, my league argues about who is actually the best manager. The official
Fantasy Premier League site shows a snapshot of where everyone stands
right now, but it doesn't make it easy to see how the season has
unfolded: who climbed, who collapsed, and whose transfers paid off.

I wanted one place where the whole league could see the full story of the season.
I also wanted a real project to practice designing a backend that has to deal with
an unreliable outside data source.

## Architecture
The frontend talks to an Express REST API. The API stores league data in a
normalized SQLite database and pulls fresh stats from the Fantasy Premier League
API through a Redis cache.
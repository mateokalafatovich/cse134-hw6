---
title: Math Racer
summary: Math Racer is a browser racing game where players answer math questions to speed up, earn coins and upgrade their cars.
date: 2026-10-19
tech: ["TypeScript", "Vite", "Vitest", "GitHub Actions"]
repo: https://github.com/JoseFelix12/CSE110-Team-1-Project
---

## Motivation
We built Math Racer as our team project for CSE 110 (Software Engineering) at UC San Diego because practicing arithmetic is usually repetitive, and we wanted to make it feel more like playing a game. Combining racing with math questions, level progression and rewards like coins and car upgrades gave players a reason to keep practicing while letting our team work through a full software engineering process together.

## Architecture
Math Racer is a client-side TypeScript game bundled with Vite, where a central Game class acts as a scene manager that owns the shared GameState, switches between registered screens (start, garage, level select, race, mini-games, shop, stats) and runs the frame loop. The racing screen and the Catch the Answer mini-game are each split into model, view and controller classes, with the race drawn on an HTML canvas and questions supplied by a separate Question module that also generates wrong-answer distractors. Player progress such as coins, stars and unlocked levels is saved to the browser's localStorage, and a Vitest test suite runs in GitHub Actions on every push.
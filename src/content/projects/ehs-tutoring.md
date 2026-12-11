---
title: EHS Tutoring App
summary: EHS Tutoring App is a small web app for Eastlake High School that helps students find peer tutors.
date: 2024-04-10
tech: ["Linux", "Apache", "MySQL", "PHP"]
repo: https://github.com/mateokalafatovich/EHS-Tutoring-App
---

## Motivation
I built the EHS Tutoring App because Eastlake High School students had no central place to find tutors, which made it hard for them to get help in the subjects and grade levels they needed. I wanted to make that connection simpler by building one platform where students could look up available tutors and staff could keep the tutor list up to date.

## Architecture
EHS Tutoring App is a server-rendered PHP app, and every page connects to a MySQL database through one shared connection file (admin/db_con.php). The public index.php posts its search form back to itself and runs a prepared query against the student_info table to list tutors matching the chosen grade and subject. The admin side works through admin/index.php, which checks the login session and loads the page file named in its ?page= parameter (dashboard, add tutor, manage admins and so on) inside a shared layout with a sidebar.
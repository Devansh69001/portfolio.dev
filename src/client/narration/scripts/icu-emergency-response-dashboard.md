# Overview

## The idea
CarePulse is a web dashboard for intensive care units. It brings patient records, vital signs, alerts and shift handover into one place, for doctors, nurses and administrators.

## Why it matters
ICU staff watch many beds at once, and bedside alarms rarely say why they went off. CarePulse turns each new reading into an alert that explains itself. It gives the measured value, the limit and the reason. It also records who responded, and how quickly.

## How it is built
I built it with Python, Django and MySQL. A rule engine checks each reading against set limits, and also looks for a worsening trend over the last two hours, before any limit is crossed.

## The outcome
The project won first place at AI Project Carnival Day, part of IGNITE AI 2026. It is a prototype. All patients are fictional, readings are typed in or simulated, and it is not a medical device.

# Detailed explanation

## Introduction
CarePulse is a hospital web application for intensive care units. It explores one question. When a patient's condition starts to change, how can software help staff notice, understand and respond?

## The problem
In an ICU, the data usually exists. The difficulty is acting on it in time. Nurses watch several beds, and alarms are noisy and give little explanation. Early warning scores help, but they are often worked out by hand, and it can be hard to see later who saw an alert and what they did.

## Objectives
I had three goals. Explain every alert in plain words. Warn about a worsening trend before a limit is crossed. And keep a record of every response.

## How it works
A nurse enters an observation, such as heart rate, oxygen saturation, blood pressure or temperature. The server first checks that the value is possible, then saves it to the database. Next, the rule engine compares it with warning and high priority limits, and studies the last two hours of readings. If something is wrong, it creates an alert. The browser checks for new alerts every five seconds, and shows a message with a sound. Staff then acknowledge and resolve the alert, and each step is saved with the user and the time.

## Technology
Django, a Python web framework, runs the pages and the business logic. Django REST Framework provides the API, and JWT tokens protect access to it. MySQL stores patients, readings and alerts. Bootstrap handles the layout, and Chart.js draws the vital sign graphs. The rule engine is plain Python with no database code, so it is easy to test.

## Main features
There are separate workspaces for administrators, doctors and nurses, and the server checks each person's permissions. Staff can upload a document, and text recognition runs on the local machine. If a report names a different patient, the system shows a warning. Any reading older than thirty minutes is marked as stale, so old data is never shown as current.

## My contribution
I built the dashboard, the alert rules and the documentation in the public repository, and I presented the project at IGNITE AI 2026.

## Challenges
One challenge was alarm fatigue. If every repeated reading made a sound, staff would soon ignore it. So each rule keeps only one open alert per patient. Repeats update that alert, and it sounds again only if it becomes more serious or comes back after recovery. I also closed a security gap, where patient data in the API could be read without signing in.

## What makes it different
Every alert can be traced to a rule, a value and a limit. I chose clear rules instead of machine learning, because there was no real patient data to train or validate a model on.

## Results and limits
The project won first place at the exhibition, and the repository has 108 automated tests. It remains a prototype. No bedside device is connected, the limits are demonstration values, and nothing has been clinically validated.

## What comes next
The next steps would be a review of the limits by clinicians, a connection to real devices through health data standards, and a silent trial. Only after that would I compare a machine learning model with the rules.

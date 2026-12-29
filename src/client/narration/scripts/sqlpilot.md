# Overview

## The idea
SQLPilot turns a question in plain English into a database query, runs it safely, and gives you a table, a chart and an explanation.

## Why it matters
Many people have questions about their data but do not write SQL. An AI model can write it for them, but letting a model talk directly to a database is risky.

## How it is built
Every query passes through eight safety layers. It is checked against the real database structure, limited to reading data, and run with a database role that is not able to write. The backend uses Python and FastAPI, with PostgreSQL as the database and Next.js for the interface.

## The outcome
On a benchmark of 58 questions, a small local model gave the correct result about 71 percent of the time. So the results still need checking, and the system shows the query it used.

# Detailed explanation

## Introduction
SQLPilot is a data analysis assistant. You might ask, which product category earned the most in the second quarter? It writes a query, checks it, runs it, and explains the answer.

## The problem
Business users normally wait for an analyst to turn a question into SQL. A language model can do that quickly, but it can also invent a column, add a filter that nobody asked for, or even try to delete data. An instruction in a prompt is not a guarantee.

## Objectives
My goal was to make the idea safe enough to be useful. Check every query before it runs. Only ever read data. And measure honestly how often the answer is right.

## How it works
First, the system screens the question for requests that would change data. It then finds the tables that matter, and gives only those to the model. The model replies with SQL. A parser turns that SQL into a tree and confirms that every table and column really exists. A safety check allows only one read only statement, and limits the number of rows. PostgreSQL then runs it with a time limit. If the query fails, the error goes back to the model so it can try again, but only a fixed number of times. Unsafe queries are blocked, and never retried.

## Technology
FastAPI runs the backend. A library called sqlglot reads the SQL as a structure, not just as text. PostgreSQL enforces the read only role itself. The AI model can run locally through Ollama, or through any OpenAI compatible service. Next.js and Recharts show the tables and charts.

## Main features
The system picks a suitable chart, explains how the query works, and keeps a history of every attempt. There is also a data explorer, and an evaluation page with the benchmark results.

## My contribution
This is a personal project. I built the pipeline, the safety layers and the benchmark, and I am the only author of the commits in the public repository.

## Challenges
The most common mistake was not broken SQL. It was a valid query with an extra filter that nobody requested, such as counting only active suppliers. That kind of error runs without any warning, so I sort every wrong answer into a category to see what to fix. Correct results rose from 63.8 to 70.7 percent between two recorded runs.

## What makes it different
Safety does not depend on the model behaving well. Even if every earlier check failed, the database role itself cannot change any data.

## Results and limits
In the second run, 70.7 percent of 58 questions gave the correct result. In the first recorded safety test, 90.9 percent of 22 difficult inputs were handled safely. The two that were missed asked about columns that do not exist. On a laptop without a graphics card, one answer can take 30 to 120 seconds.

## What comes next
A stronger model is the most direct improvement, and it only needs a settings change. For larger databases, I would also improve how the right tables are found.

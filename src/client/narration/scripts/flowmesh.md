# Overview

## The idea
FlowMesh is a visual workflow builder. You draw a series of steps on a canvas, such as calling an API or asking an AI model, and the engine runs them for you.

## Why it matters
When these steps live in a script, it is hard to see what failed, to retry it, or to stop it safely.

## How it is built
Each workflow is saved as a graph. The engine, written in Python with FastAPI, runs every step in the right order. It handles retries, time limits and cancellation, and records what each step did. The editor is built with Next.js.

## The outcome
It is a working prototype with 242 automated tests, and all twelve documented reliability cases pass. By default it uses a mock AI provider, so you can try it without an account or an internet connection.

# Detailed explanation

## Introduction
FlowMesh is a workflow automation engine with a visual editor. It connects AI models, web requests, data changes and conditions into one flow that can be used again.

## The problem
Using AI in real work is rarely a single call. You collect data, ask a model, check its answer, choose a path, and send the result somewhere. A script can do this once. But later it is hard for someone else to read it, or to answer a simple question. Why did last Tuesday's run fail?

## Objectives
I wanted people to draw a workflow, run it, and see exactly what happened at every step. And since the server runs something that a user designed, it had to do that safely.

## How it works
The canvas saves the workflow as a JSON document, made of nodes and connections. Before a run, the engine checks the graph for problems, such as loops or missing links. Then it starts each step as soon as the steps before it are finished. Independent steps can run at the same time. When a condition chooses one path, the other path is marked as skipped, and the workflow carries on without waiting for it. The status, timing and result of each step are saved as they happen.

## Technology
Next.js and TypeScript build the canvas and the dashboard. FastAPI provides the API, and Pydantic checks the data that comes in. PostgreSQL stores workflows and run history, with SQLite for tests. AI steps can use OpenAI, a local model through Ollama, or a built in mock provider.

## Main features
There are seven types of step, including AI calls, web requests, conditions and data changes. Every step can have its own time limit and retry rules. A failed step is only retried when that makes sense. For example, a busy server is tried again, but a wrong request is not.

## My contribution
This is a personal project. I designed the engine and the editor, and I am the only author of the commits in the public repository.

## Challenges
The hardest part was safety. Users can write small expressions, but running them directly as Python code would be dangerous. So I built a restricted evaluator that allows only approved operations. Web requests are also checked, so a workflow cannot reach private addresses inside a network. Secrets are removed before anything is saved.

## What makes it different
The scheduler follows connections, not fixed layers. That is why two branches can split and join again without getting stuck.

## Results and limits
There are 242 automated tests, and all twelve reliability cases behave as documented, including the ones that are designed to fail. It is still a prototype. Access uses a shared key without user accounts, a run does not survive a server restart, and loops are not supported.

## What comes next
Those limits are the natural next steps. I would add user accounts, runs that continue after a restart, and support for loops.

# Overview

## The idea
EvidenceRAG answers questions about your documents, and shows exactly where each answer came from. RAG means retrieval augmented generation. The system searches for relevant passages first, and only then writes an answer.

## Why it matters
Many document chatbots sound confident even when the document says nothing about the question. For technical work, a wrong number stated confidently is worse than no answer.

## How it is built
I built it with Python, FastAPI, Next.js and the Qdrant vector database. It combines search by meaning with search by keyword, checks how strong the evidence is, and verifies each quote against the original text. If the evidence is too weak, it declines to answer.

## The outcome
On a benchmark of 54 questions, it found the right passage in the top five results every time, and 85 percent of its answers were correct. That benchmark is small, and I wrote its documents myself.

# Detailed explanation

## Introduction
EvidenceRAG is a question and answer system for technical documents. You upload files, ask a question in plain language, and get an answer with numbered citations. Each citation opens the original document at the page it came from.

## The problem
Engineers spend a lot of time looking for one fact in a long manual. Chatbots can help, but it is often hard to check their answers, and they may invent something when the document is silent.

## Objectives
I set three rules. Answer only from the uploaded documents. Show the exact source. And say so when there is not enough evidence.

## How it works
When you upload a document, the system reads it page by page and splits it into small passages. Each passage is turned into a list of numbers that represents its meaning. This is called an embedding. When you ask a question, two searches run. One compares meaning, and the other matches exact words, which helps with things like error codes. The two lists are merged, and a second model reads the question and each passage together to choose the best five. If even the best passage is not relevant, the system stops there and declines. Otherwise it writes an answer, removes any citation that does not exist, and checks each quote word for word.

## Technology
FastAPI provides the backend API. Qdrant stores the embeddings and searches them quickly. BM25 is the keyword search method, and I wrote that part myself. Sentence Transformers creates the embeddings, and a cross encoder does the final ranking. PostgreSQL or SQLite stores documents and history. Next.js builds the interface. The answer can come from an OpenAI compatible model, from a local model through Ollama, or from a built in mode that needs no language model.

## Main features
Besides cited answers, there is a document library, a question history and an evaluation page. Every answer is marked as supported, partially supported, or insufficient evidence.

## My contribution
This is a personal project. I am the only author of the commits in the public repository.

## Challenges
An existing keyword search library gave poor results on a small set of documents, because common words received zero or negative scores. I replaced it with a short version of my own, covered by tests. I also learned that a small language model often wrote the correct fact with the wrong citation number. A final check now lowers the status of those answers, instead of showing them as fully supported.

## What makes it different
The evidence is treated as the main product, and the answer is a summary of it. Declining is a planned feature, not an error.

## Results and limits
On 54 questions, the right passage was in the top five every time, and 85 percent of answers were correct. The system declined 88 percent of the questions that had no answer. This used five documents written for the test, and the built in mode without a language model. Scanned PDFs are not supported.

## What comes next
I would like to add text recognition for scanned files, a stronger check of meaning, and a larger test set of public documents.

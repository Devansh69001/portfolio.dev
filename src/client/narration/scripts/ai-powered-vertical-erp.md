# Overview

## The idea
Vertical ERP is a business system for companies that install and maintain CCTV equipment. It is my final year major project, and I'm building it in a team of four.

## Why it matters
In this business, stock does not just leave a warehouse. It travels in a technician's van, gets installed, comes back, and sometimes comes back broken. Many systems would record all of that as a single stock issue.

## How it is built
We model the full loop. Every movement goes into a ledger that is only ever added to, so stock, jobs, invoices and technician payments can be checked against each other. It uses TypeScript, with NestJS for the API, Next.js for the screens, and PostgreSQL for the data.

## Where it stands
It is still in development and not deployed. The AI and document features have connection points in the code, but no AI provider is configured yet.

# Detailed explanation

## Introduction
Vertical ERP is an inventory and field service system. ERP means enterprise resource planning, which is software that runs the daily work of a business. Our reference customer is a company that sells, installs and maintains CCTV and security equipment.

## The problem
Imagine a technician who takes ten cameras in a van. Seven are installed, two come back, and one is faulty. If the system records only that ten cameras left, nobody can say where each one went, what to bill, or what to pay the technician.

## Objectives
Our aim was to follow every item from purchase to installation, return or repair, and to make sure that stock, jobs, invoices and payments always agree.

## How it works
Stock is first received into a warehouse. When a job is planned, items are issued to a technician as a consignment. After the visit, the technician records what was installed, what came back and what was defective. The system then checks that the numbers add up. Until they do, the technician's settlement stays blocked. The same flow continues into quotations, tax invoices, payments and maintenance contracts.

## Architecture
The code is split into layers. The domain layer holds the business rules, and it is not allowed to depend on the database or the web framework. A code check enforces that. The database layer stores the data, the API connects the two, and the web application shows the screens. Each change is saved together with an audit record, in one transaction. So either everything is saved, or nothing is.

## Technology
TypeScript is used across the whole project. NestJS, running on Fastify, provides the API. Next.js and Material UI build the interface. PostgreSQL stores the data, and Prisma connects it to the code. Turborepo manages the separate packages in one repository.

## Main features
The system covers procurement, sales, GST invoicing, contracts, automation rules and reports. One shared engine works out price and tax for every document, so two screens cannot disagree about a total.

## My contribution
I am one of four team members, and I maintain the public repository. Our report does not divide the work between the four authors, so I credit the whole team.

## Challenges
Money was one challenge. Computers can make tiny rounding errors with decimal numbers, so we store every amount as a whole number of the smallest unit. Another was two people changing the same stock at the same time. We lock the balance before reading it, and the tests run movements at the same moment to confirm that the totals still match the ledger.

## What makes it different
The stock balance is always backed by the ledger. If a figure looks wrong, you can follow each movement that produced it.

## Results and limits
The README reports 899 automated tests, and the API tests run against a real PostgreSQL database. The project is not deployed. AI and document reading are prepared in the design, but switched off until a provider is configured. When they do run, a person must approve the output before it can affect stock or money.

## What comes next
The next steps are to connect and test an AI provider, run background tasks on a schedule, and prepare the system for real use.

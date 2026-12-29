# Overview

## The idea
DataForge is a data engineering platform for an online store. It collects raw data from six different sources, checks it, cleans it, and produces tables that analysts can trust.

## Why it matters
Business data often arrives with duplicates, missing values and impossible dates. If it goes straight into a report, the mistakes stay hidden.

## How it is built
The pipeline has three layers, called bronze, silver and gold. Bronze keeps the data exactly as it arrived. Silver holds checked and cleaned data. Gold is ready for analysis. I used PySpark for processing, PostgreSQL as the warehouse, dbt for the reporting tables, and Apache Airflow to run it all in order.

## The outcome
It processes about 1.13 million rows and applies 76 quality rules. Bad rows are never thrown away. They are kept with the reason they failed. All of the data is synthetic, and it runs on a single machine.

# Detailed explanation

## Introduction
DataForge is a batch data platform for e-commerce and inventory analysis. Batch means that it processes data in planned groups, not as a live stream. It covers the complete path of a data engineering project, from raw files to a finished dashboard.

## The problem
Picture an online store with separate systems for customers, products, orders, stock and shipping. Each one sends data in its own format. There are duplicate orders, negative quantities, broken lines and one country spelled three different ways. Yet the business still asks simple questions. What was last month's revenue? Which products are about to run out?

## Objectives
I wanted a pipeline that catches bad rows, keeps them with a reason, and gives the same result if it runs twice.

## How it works
First, the system reads six sources, which include CSV files, JSON files, a REST API and application logs. It stores an untouched copy in the bronze layer. Then 76 rules check each row. Rows that fail go into quarantine, with the rule, the source file and the batch. Rows that pass are cleaned, given proper types and stored in silver. PySpark then joins and summarises them into gold tables. These are loaded into PostgreSQL, where dbt builds and tests the final reporting tables. An API and a dashboard read the result.

## Technology
PySpark handles large joins and calculations. Parquet, a compressed column format, stores the three layers. PostgreSQL is the warehouse. dbt keeps the reporting logic in tested SQL files. Airflow runs 25 tasks in the right order, and retries a task if it fails. FastAPI serves the data, and Streamlit shows six pages of business charts.

## Main features
The pipeline notices when a source adds or removes a column. If too many rows fail, it stops before anything is published. And after the first load, it only processes the months that changed.

## My contribution
This is a personal project. I designed and built the pipeline, and I am the only author of the commits in the public repository.

## Challenges
A big challenge was making reruns safe. Each file is recognised by its content, so the same file is skipped the second time. Each record has a stable key, so it is updated and not added again. In a test rerun, not one duplicate row was inserted. The safety stop also proved useful during development, when 6.4 percent of order lines failed against a limit of 5 percent.

## What makes it different
I wrote a small rule engine of my own, because I needed every rejected row to carry the exact rule it broke, and all the rules to run in one pass over the data.

## Results and limits
The first load handled about 1.06 million rows in under three minutes on my machine. There are 41 Python tests and 68 dbt tests. The data is synthetic, everything runs on one machine, and there is no streaming.

## What comes next
Next, I would add streaming for stock and shipping events, a tool that resubmits corrected rows, and alerts when data quality changes suddenly.

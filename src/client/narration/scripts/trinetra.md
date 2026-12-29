# Overview

## The idea
Trinetra is an offline investigation tool that monitors and analyses Bitcoin transaction traffic. We made it for a Smart India Hackathon 2026 problem statement, as Team Sentinels.

## Why it matters
Bitcoin shows addresses, not people, and one person can use thousands of them. Investigators need to know where to look first, and why.

## How it is built
Trinetra links transactions with network information, such as which IP address first passed them on. It then calculates 73 features for each entity, and uses machine learning to build a ranked list of leads. Every alert comes with the reasons behind its score.

## The outcome
On our own synthetic benchmark, 98 of the top 100 alerts were correct. That shows it can recover patterns we planted. It is not a measure of real world accuracy, and every alert is a lead, never a verdict.

# Detailed explanation

## Introduction
Trinetra is an offline tool that helps an analyst investigate Bitcoin transaction traffic. We built it for Smart India Hackathon 2026, problem statement SIH26146.

## The problem
Bitcoin addresses are cheap, and one actor can use thousands. Illegal flows, such as ransomware payments or money mixing, hide inside a large volume of normal activity. The blockchain shows what moved, but not where it entered the network. A black box score is not enough either, because an investigator must be able to check the evidence. And sensitive work often happens on computers with no internet connection.

## Objectives
We wanted to connect blockchain data with network data, rank what looks suspicious, explain each ranking, and export evidence that a person can check. All of it had to work offline.

## How it works
The pipeline has twelve stages. It reads transaction files in CSV, JSON or XML, checks each row, and sets bad rows aside with a reason. It groups addresses that appear to belong together into entities. It links each transaction to the IP address that first relayed it, with a confidence score. Then it builds a graph of entities, transactions and IP addresses, and calculates 73 features for every entity. Finally, the models score each entity, and the top 200 become alerts.

## Technology
The pipeline is written in Python. DuckDB, a database that lives in a single file, stores the data, so no database server is needed. XGBoost is the main model. It compares each entity with seven known patterns, such as peeling chains and mixers. An isolation forest, which needs no labels, looks for anything unusual. SHAP shows which features raised or lowered each score. FastAPI serves the results to a React dashboard, which only listens on the local machine.

## Main features
Analysts get a ranked alert queue, a visual link graph, watchlists and case notes. They can export an evidence report as a PDF, with a digital fingerprint of every source file. Their feedback can also be used to retrain the model.

## My contribution
This is a team project. I maintain the public repository, which holds the pipeline, the models and the dashboard. We did not record individual roles there, so I present it as team work.

## Challenges
One useful lesson came from a feature that was always zero. It caused no error and failed no test. We found it only when a hand written rule that used it never fired. After the fix, detection of peeling chains roughly tripled. We also found that ransomware collection points were being left out before scoring, and corrected that too.

## What makes it different
Trinetra does not only give a score. It names the pattern, shows the reasons, and states how confident it is about each IP link. It says clearly that such a link is evidence, not an identification.

## Results and limits
On 500,000 synthetic observations, 98 of the top 100 alerts were correct, and the model did about ten times better than hand written rules. The repository has 219 automated tests. All of these results use data from our own generator, so they do not prove real world accuracy. Ransomware collection and rapid cross border movement are still the weakest classes.

## What comes next
Future work includes testing on real labelled data, live input from a Bitcoin node, and secure access for more than one user.

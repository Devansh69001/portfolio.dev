# Overview

## The idea
These are two of my early machine learning notebooks. One predicts whether a breast tumour is malignant or benign, and the other predicts the selling price of a used car.

## Why it matters
I used them to practise the full path of a machine learning task. Load the data, clean it, explore it, train a model, and measure the result.

## How it is built
Both use Python with pandas and scikit-learn. The first uses a random forest, which combines many decision trees. The second uses linear regression, which fits a straight line relationship between the features and the price.

## The outcome
The cancer model was correct for 110 of 114 test cases. The car price model was weaker, with an R squared score of 0.60. This is coursework on well known datasets, and it is not a medical tool.

# Detailed explanation

## Introduction
This project contains two Jupyter notebooks from March 2025. They are early learning exercises, and they cover the two main types of prediction. Classification predicts a category, and regression predicts a number.

## The problem
The first notebook asks whether a breast tumour is malignant or benign, based on measurements of the cells. The second asks what a used car should sell for, based on details such as its age, fuel type and transmission.

## Objectives
The aim was to practise each step, and to see how a model behaves on data it has not seen before.

## How the cancer notebook works
I load the data with pandas, check for missing values, and remove the ID column because it carries no useful information. The data is split so that 80 percent trains the model and 20 percent tests it. The values are scaled to a similar range, and then a random forest with 100 decision trees learns from the training data. A confusion matrix shows which test cases it got right and wrong.

## How the car price notebook works
Here I turn the year into the age of the car, and convert text, such as the fuel type, into numbers. A heat map shows which features move together. Then linear regression predicts the price, and I measure how far the predictions are from the real values.

## Technology
Pandas handles the tables, and NumPy handles the numbers. Matplotlib and Seaborn draw the charts. Scikit-learn provides the models, the data split and the scores.

## My contribution
This was individual coursework.

## Results
The cancer model reached 96.5 percent accuracy, which is 110 of 114 test cases. The car price model had an R squared score of 0.60, so it explains about 60 percent of the variation in price. Its average error was 2.03, in the price units of the dataset.

## What I would improve
Each notebook uses a single split of the data, with no cross validation, so another split could give a different score. For the cancer data, I would also look closely at missed malignant cases, because accuracy alone hides them. For the car prices, I would compare a model that can learn curved relationships.

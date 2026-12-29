# Overview

## The idea
This is a small four wheel car that you drive by moving your hand. It was my first hardware project, built with a team in 2024.

## Why it matters
Remote controlled vehicles usually need a joystick or buttons. A hand gesture can feel more natural, because the car simply follows the movement.

## How it is built
Hand movement is turned into motion data and sent over a wireless link. An Arduino on the car reads each command and controls the wheels through a motor driver.

## The outcome
We showed the car at the AARAMBH 2024 Ideathon at Don Bosco Institute of Technology. It is a demonstration model, and the source code and circuit diagram have not been published.

# Detailed explanation

## Introduction
The gesture controlled car is an IoT prototype. IoT means the Internet of Things, where physical devices sense, communicate and act. It is a four wheel vehicle that follows the movement of a hand.

## The problem
Remote controlled vehicles usually need a joystick. We wanted to try a more direct way to control movement.

## Objectives
The goal was simple. Tilt a hand, and make the car move in that direction, without a wire between them.

## How it works
The system is a chain of small steps. First, the movement of the hand is sensed and turned into motion data. That data is sent over a wireless link. On the car, an Arduino board receives it and decides which command it means. The Arduino then signals a motor driver, which supplies the power that the motors need. The wheels turn, and the car follows the gesture.

## Hardware
The Arduino is the controller, or the brain of the car. The motor driver is needed because a small controller cannot power motors directly. The prototype also has a four wheel chassis, a battery pack and a small LCD module.

## My contribution
We built and demonstrated the car as a team. Individual roles were not recorded, so I present it as shared work.

## Results and limits
We demonstrated it at the AARAMBH 2024 Ideathon on 7 and 8 May 2024, and I have the participation certificate. The code, the circuit diagram and the exact sensor details are not published, and we did not record measurements such as range or response time.

## What comes next
A good next step would be to rebuild the car with published code, a circuit diagram and measured results.

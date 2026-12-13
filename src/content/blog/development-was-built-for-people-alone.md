---
title: "Development Was Built for People Alone"
date: "2026-12-12"
excerpt: "AI changed who does the work. Codebases, infrastructure, and teams have to be restructured for developers working with AI."
products:
  - "technical-executive"
  - "ai-enablement-seminar"
---

Most of how we build software assumes that everyone doing the work can absorb context over time. A new hire reads some code, asks questions, sits in on an incident, and six months later knows why the payment service is strange.

Our codebases, our infrastructure, and our teams are arranged around that assumption. AI breaks it. An assistant can produce a change in minutes, but it does not get the six months. It works from what it can read right now.

My argument is simple: AI changed who does the work, so the way we structure development has to change with it.

## The Codebase Is the Briefing

A person can work around a confusing codebase by remembering where the traps are. An AI assistant meets every trap for the first time, every time.

So structure stops being a matter of taste. Clear module boundaries, one way of doing each common thing, and names that say what they mean decide how much of the system has to be understood to change one part of it. Put what cannot be inferred from the code, such as the unusual build command or the rule that exists for a legal reason, in short instructions next to it.

## Infrastructure Is Part of the Program

Your application's behavior depends on where it runs: timeouts, permissions, queues, network rules. If that knowledge lives in a cloud console and in two people's heads, your assistant is guessing.

Infrastructure as code used to be about rebuilding environments. It is now also how AI learns what your software is deployed on, as long as it is kept current.

## Tests Are the Feedback Loop

When code gets cheaper to write, knowing whether it works becomes the constraint. An assistant that can run a fast, trustworthy test suite can check its own work. One that cannot hands every question back to a person, and your review queue becomes the new bottleneck.

A test suite used to protect you from your own changes. Now it also sets how much work you can safely delegate.

## Teams Have to Change Too

This is the part I see skipped most easily.

Entry-level developers learned judgment by doing the small tasks that AI now does quickly. If we hand those tasks to a tool and change nothing else, we should not expect senior engineers to appear later. Learning has to be designed on purpose: reviewing generated code, explaining decisions, owning something small from end to end.

New managers have a matching problem. More output means more to review, more decisions about what is worth building, and more people unsure what their own role is now. That takes coaching, not a tool rollout.

## Where to Start

Pick one service. Ask an assistant to make a small, real change to it, and watch where it guesses. Each wrong guess points at context that lives only in someone's head. Write it down, put it where it can be read, add the test that would have caught the mistake, and try again.

Then do it for the next service.

That is the work I do, with teams through our [AI Enablement Seminar](/products/ai-enablement-seminar) and one person at a time through [1:1 coaching](/products/technical-executive). If you are wrestling with it, [I want to hear about it](/contact).

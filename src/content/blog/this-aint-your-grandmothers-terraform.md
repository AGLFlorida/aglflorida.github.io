---
title: "This Ain't Your Grandmother's Terraform"
date: "2027-01-01"
excerpt: "Terraform used to be about replayable infrastructure. Now it is also how AI learns what your application runs on."
products:
  - "ai-enablement-seminar"
---

## The Old Job

For most of its life, Terraform has had a clear job: write your infrastructure down so you can run it again. Stand up staging that looks like production. Rebuild after a bad day. Stop relying on the one person who remembers which boxes were checked in the console.

That job still matters. It is just no longer the only one.

## The New Reader

Your infrastructure code now has a second audience: the AI assistant working in your repository.

The infrastructure your application is deployed on is a key part of how you develop it. It decides where configuration comes from, what can talk to what, how long a request may run, and which managed services you can lean on. A developer learns this over months. An AI assistant starts each session knowing only what it is given.

Give it application code alone and it fills the gaps with plausible guesses. It may add a local file cache to a service that runs as disposable containers. It may assume a queue you do not have, or a database version you have not upgraded to. The code can look right, pass review, and still not fit where it has to run.

Put the Terraform where the assistant can read it and those guesses become lookups. It can see the runtime, the timeouts, the environment variables, the network rules, and the permissions granted to the service. "Why does this call fail in production but not on my laptop?" turns into a question it can investigate.

## Up to Date Is the Whole Point

Context that is wrong is worse than context that is missing, because it gets believed.

Terraform files describe what you intend to run. They do not prove it is what you are running. Someone raises a limit in the console during an incident, the code never catches up, and now your AI is confidently reasoning about an environment that does not exist.

So treat accuracy as a feature you maintain:

- **Check for drift on a schedule.** `terraform plan` reads the current state of your real resources before comparing them with your configuration. Run it in CI with `-detailed-exitcode`, where exit code 2 means there are changes, and have someone look when that happens. Changes merged but not yet applied show up too, which you also want to know.
- **Reconcile out-of-band changes.** `terraform plan -refresh-only` shows what changed outside Terraform. Applying it updates state, not your `.tf` files, so bring the code in line as well. The code is what your assistant reads.
- **Close the console habit.** Emergency changes happen. The follow-up pull request is part of the incident, not a chore for later.

## Make It Readable

- **Keep it near the application.** Same repository if you can, or a documented path the assistant can open.
- **Name things for what they do.** `payments_worker_queue` carries meaning. `queue2` does not.
- **Describe variables and outputs.** A short `description` explains intent that a resource block cannot.
- **Write down the why.** One comment about why a timeout is set where it is saves a confident suggestion to change it.

## Know What Your Tools See

HashiCorp publishes a [Terraform MCP server](https://developer.hashicorp.com/terraform/mcp-server) that gives AI tools current provider and module documentation from the public registry, and access to HCP Terraform and Terraform Enterprise workspaces. That helps an assistant write valid Terraform against current providers. It is not a substitute for an accurate picture of your own infrastructure in your repository.

And keep secrets out of reach. State files and plan output can contain sensitive values. Give your assistant the configuration, not the state, and scope any tool that can change infrastructure as carefully as you would scope a new hire. Probably more so.

## Start This Week

Run a plan against production. If it comes back clean, make your infrastructure code part of the context your assistant reads. If it does not, you have found the gap between what your team believes is running and what is.

Infrastructure is one piece of a larger shift: [development was built for people alone](/blog/development-was-built-for-people-alone).

Teaching teams to build this kind of context is part of our [AI Enablement Seminar](/products/ai-enablement-seminar). If you want to talk it through, [contact us](/contact).

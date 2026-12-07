# 0001: Show build info in the footer

Status: approved
Milestone: M0
Issue: to be filed with the label `ready`

## Problem

To test the agent pipeline end to end, and to know which build is running in dev or prd, the app should show what it is running.

## User story

As the owner testing a deployment, I want the app to show its version and commit, so that I know which build I am looking at.

## Acceptance criteria

- [ ] Every page shows a footer with the text `Build <short commit sha>`, where the SHA is the commit the app was built from.
- [ ] When the commit is unknown (for example in local development) the footer shows `Build dev`.
- [ ] The value comes from the `GIT_SHA` environment variable at build time, injected through a Vite define with a typed constant, and read in one place.
- [ ] A unit test covers both the known-commit and unknown-commit cases.
- [ ] An end-to-end test checks that the footer is visible on the configurator page.

## Out of scope

Version numbers, release notes, a changelog page.

## Test notes

Keep the formatting logic in a small pure function so it can be tested without a browser. The app build reads the commit from the environment variable `GIT_SHA`. The Dockerfile and the dev deploy workflow already pass it, and agents may not edit them.

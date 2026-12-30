# GitHub Setup

Repository URL (owner-provided):

`https://github.com/minkhantthu2692-gif/offline-first-document-studio.git`

1. Create an empty public GitHub repository if it does not already exist. Do not initialize it with a README, license, or .gitignore if you intend to push this archive as the first commit.
2. Verify the repository URL above before using it.
3. Initialize Git locally, inspect the files, and add the remote only after verifying the URL.
4. Configure authentication using Git Credential Manager, SSH, or GitHub CLI. Never place tokens in this file.
5. Default branch recommendation: `main`.
6. Protect `main` once CI exists. Require CI checks and review for pull requests.

## Agent permission gate
The agent must not create or change the remote, commit, or push until the user explicitly approves. Each completed task must end with a report and a request such as:

> Task X is complete. Tests: ... Diff summary: ... Proposed commit: `feat(scope): ...`. May I commit and push this task to `<branch>`?

No approval means no commit and no push.

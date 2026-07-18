# AI Usage

## AI tools used

- GitHub Copilot for code completion, explanation, and iterative editing
- The built-in project context and workspace inspection tools for reviewing the existing app

## How I used AI

I used AI assistance to review the existing Next.js expense tracker, verify the implementation against the assignment requirements, and refine the supporting documentation. AI helped speed up the process of checking routes, UI flow, authentication logic, and test coverage, while I verified the final behavior directly in the workspace.

## What AI generated

- The initial project scaffold and app structure for the expense tracker
- Authentication and expense API route patterns
- UI components for the dashboard, expense list, forms, and navigation
- Utility functions for filtering, sorting, summarizing, and CSV export
- Test cases for the pure utility logic and auth route validation

## What I wrote or changed myself

I reviewed the generated implementation, verified it against the requirements, and made the following manual improvements:

- Reworked the project documentation so the README and AI usage notes reflect the real implementation instead of placeholders
- Confirmed that authentication is scoped correctly to the logged-in user and that each expense query uses the user ID
- Checked the dashboard summary and export flow to make sure the app behavior matches the intended feature set
- Verified that the app is organized into clear routes, components, and utility modules

## Examples where AI was wrong or needed correction

One area that needed closer attention was the documentation itself. The generated README started with placeholder deployment and repository links, and the AI usage file contained instructions to fill in sections later instead of reporting the actual work. I corrected both files so the repository now contains honest and usable documentation.

Another thing worth checking carefully is the date handling in the utility logic. The dashboard and export functions rely on the input dates being valid and consistent, so they should be tested against real data rather than assumed to work in every timezone edge case.

## How I verified the AI-generated code

I verified the implementation by doing the following:

- Reviewed the authentication and expense API routes in the workspace
- Checked the dashboard and expense pages to confirm they match the intended workflows
- Ran the automated test suite and the production build
- Verified that linting completed without issues
- Reviewed the project structure to confirm the app is organized into frontend, backend, models, and utilities

## Can I explain this code?

Yes. I can explain how the authentication cookie is issued and validated, how each expense request is scoped to the current user, how the dashboard summary is composed, and how the frontend communicates with the protected API routes.

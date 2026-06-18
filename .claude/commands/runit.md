Run the Restful Booker Playwright API test suite for this project.

Steps:
1. Change to the project root: `d:\Programming\AI_Tutorials\Class4_n8nProject`
2. If `node_modules` does not exist, run `npm install` first to install @playwright/test.
3. Run `npx playwright test` and stream the output so the results are visible.
4. After the run completes, report a summary: total tests, passed, failed, skipped, and duration.
5. If any tests failed, list the failing test IDs (e.g. TC_009) and their error messages.
6. If the user wants to run only a specific category, they can pass an argument like `/runit auth` or `/runit create` — in that case run `npx playwright test <argument>` to filter by filename.

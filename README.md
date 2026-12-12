# Mateo Kalafatovich - Portfolio

## Build and preview

- Node version: 22.23.5
- Install: `npm ci`
- Build: `npm run build`
- Preview: `npm run preview` (http://localhost:4321)
- Output folder: `dist/`

## Rebuild checks

### Shared Layout (Part 1)

Every page wraps its content in [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro), which provides the `<head>`, site-wide styles ([`src/css/styles.css`](src/css/styles.css)), and the shared navigation and footer from [`src/components/Header.astro`](src/components/Header.astro) and [`src/components/Footer.astro`](src/components/Footer.astro).

**To reproduce:** change a label in the `links` array in `Header.astro` (for example, `Contact` → `Get in touch`), run `npm run build`, and the nav changes on every page:

- https://cse134-hw6.vercel.app/
- https://cse134-hw6.vercel.app/interests/
- https://cse134-hw6.vercel.app/contact/
- https://cse134-hw6.vercel.app/projects/
- https://cse134-hw6.vercel.app/projects/starboys-fpl/ (and other project pages)

### Collection (Part 2)

Projects come from one Markdown file per project in [`src/content/projects/`](src/content/projects/), with required fields (`title`, `summary`, `date`, `tech`, `repo`) checked at build time by [`src/content.config.js`](src/content.config.js). The same entries feed the following templates:

- Index: [`src/pages/projects/index.astro`](src/pages/projects/index.astro) → https://cse134-hw6.vercel.app/projects/
- Detail pages: [`src/pages/projects/[id].astro`](src/pages/projects/[id].astro) → `https://cse134-hw6.vercel.app/projects/<file-name>/`

I started with two entries (Starboys FPL, EHS Tutoring App) and then added `math-racer.md` without changing any template. After rebuilding, it appears on the index and has its own page:

- https://cse134-hw6.vercel.app/projects/
- https://cse134-hw6.vercel.app/projects/math-racer/

**To reproduce:** add `src/content/projects/<name>.md` with the fields above and run `npm run build`. The entry appears on the index and at `/projects/<name>/`. Leaving out a required field such as `summary` makes the build fail and name the file.

## Portfolio Walkthrough

### Question 1

My site is primarily for recruiters as well as academic peers to review and judge my projects and expertise in software development. When a user enters my site, they will start the homepage which has some brief information about me as well as my education and experience. There is a navigation bar at the top of the screen for them to navigate to the projects, interests and contact page.

I placed my web component in each individual project page, such as `/projects/starboys-fpl/` in order to provide a mechanism to show recruiters what were the most recent changes to each of my projects, using the GitHub API. It does so by processing commit data from https://api.github.com/repos/mateokalafatovich/repo-name/commits.

BaseLayout.astro defines the shared layout for the entire site. It imported the Header and Footer components to ensure that each page would have these exact components. A slot tag was placed within the two main tags in the BaseLayout file, where each other file, such as the home page, projects page and contact page, can then inject its HTML into.

Once the build command is run, Astro produces a deploy-ready version of the entire site in a folder `/dist`. The `dist/` folder contains prerendered HTML and assets.

### Question 2

When the API request succeeds, a user sees a list of the most recent commits made to a project, to showcase the latest changes made to that project. They also receive a message saying "Showing the [number] most recent commits."

When the request is blocked, the existing commits stay on screen if they had already been loaded. However, a message below them is shown which says, "Could not load recent commits from GitHub. The list below may be out of date. Check your connection, then select 'Refresh' to try again." `repo-activity.js:98-102` sets an error message and keeps the existing this._commits, keeping the old list.

Once the request is unblocked and a user clicks the refresh button, the list updates and the message now says "Showing the [number] most recent commits." `repo-activity.js:18` will ensure that when a user refreshes, the latest commits are shown again due to its event listener for a click on the button.

With JavaScript disabled, the user will simply be provided with a link that takes them to the commit history of the GitHub repository of the project instead, with a message that says "See recent commits on GitHub." There will be no selector for the user to choose how many commits they'd like to see, since they cannot see any commits at all anyway.

### Question 3 (C)

Progressive enhancement is a philosophy which focuses on building structure for content first, and then enhancing it with presentation (CSS) and interactivity (JavaScript). Graceful degradation is a philosophy which focuses on providing a user with the full experience of interactivity and presentation first, and then creating fallbacks for users who may not have access to all of the interactive features. Progressive enhancement is best for content-heavy sites, while graceful degradation is best for interactive apps. My site used progressive enhancement, providing structure with HTML first, then improving presentation with CSS to add theme, and finally adding interactivity through JavaScript to add features such as switching themes and a web component. Graceful degradation was used to create a fallback for the web component. When the repo activity web component was not available, perhaps due to No-JS, a link to the commits for a given project was provided instead.

### Question 4 (A)

If I had more time, I would implement caching into my site. Many of the projects are older and don't have as many recent changes. It doesn't make sense to always have to call the API, espcially if it is occassionally unavailable. Using caching will ensure that data can be retrieved quickly without needing to call it. This would also comply with the professor's law of performance about fetching data less often. I could make the page more useful by making the API call once per day and adding a counter to show when the last time that the repository activity data has been updated on my site. When a request fails, the site can fallback on cached data. It can reuse the previous repository commit history already cached, and leave the date counter as is, to indicate that the information is not up to date.

I would need to update `public/js/repo-activity.js` so that after a successful fetch, data is stored within localSotrage using a per-project key. The component would therefore show the most recent data, then cached data if that is not available, and finally the fallback message if there is nothing in the cache.

The tradeoff is that users will see commits that are up to 24 hours old, and not necessarily the most recent ones. However, I maintain that this is enough time. Recruiters and other visitors don't necessarily need to know the second a about a change made to project the second it is implemented.

This implementation could be tested using DevTools and LocalSotrage to inspect how commit data is stored there. We could try to clear storage and/or block the API request to test how the site responds and confirm that the fallback message appears.

### Question 5

Claude suggests I add the following lines:

``` typescript
interface Props {
  /** Page-specific title; " | Mateo Kalafatovich" is appended */
  title: string;
  /** Used for the meta description and search snippets */
  description: string;
}
```

However, it is not necessary. The code seems out of place, since the rest of the site is built using vanilla JavaScript. Adding a TypeScript interface is unnecessary. The Astro build will not check for these types regardless, and the usage of both title and description are clear from their usage within the title tag and meta tags, respectively.

I would run npm build with and without the change to notice any changes in the functionality of my site. Perhaps I'd even run my site through a validity checker to notice if there are any issues with the current version. However, as I don't see any issues, I find the suggestion from AI unnecessary and adding extra lines of code.

The screenshots of the AI recommendation are pasted in the root of the repository as `claude-suggestion-1.png` and `claude-suggestion-2.png`.
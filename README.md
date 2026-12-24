# Astrophysics & Atmospheric Lab website

A static website: no build step, no server needed. Open `index.html` in a browser.

## Updating content

Everything on the site comes from **`data.js`**. Open it in any text editor:

| Section in `data.js` | What it controls |
| --- | --- |
| `LAB` | Lab name, tagline, about text, address, email |
| `RESEARCH_AREAS` | Cards on the home page |
| `PEOPLE` | Faculty, postdocs, PhD scholars, MSc students, alumni |
| `PUBLICATIONS` | Papers (searchable, filter by year and type) |
| `THESES` | PhD theses and MSc dissertations |
| `PROJECTS` | Ongoing and completed projects |
| `NEWS` | News list on the home page |

- To add someone, copy an existing `{ ... }` block in `PEOPLE` and change the values. Give each person a unique `id`.
- To show a paper or project on a person's profile, put their `id` in that entry's `people: [...]` list.
- Photos: put the image in `images/people/` and set `photo: "images/people/name.jpg"`. Without a photo, initials are shown.
- When a student graduates, change their `group` to `"alumni"` and add `degree`, `year` and `now`.
- Fields left as `""` (emails, alumni years and current positions, projects, news) are waiting for real details.

## Putting it online

Upload the folder to any static host. With GitHub Pages: create a repository, upload these files, then
Settings → Pages → deploy from the `main` branch.

# Adding project screenshots

The project pages show a media section only when a record lists real images. Use
synthetic data for every capture.

## Ion OS

1. Set `ION_DATA_DIR` to a new, empty folder, then run `npm run dev` in the Ion OS
   repository.
2. Before capturing anything, confirm the app shows no existing records. If it shows
   real ones, stop: it is using your own data directory.
3. Create invented areas, projects and tasks. For calendar views, connect only a
   throwaway Google account holding invented events.
4. Leave Finance closed.
5. Suggested shots: Home with Ion Core, Today, the command palette, the week view.

## RooMe

Capture from a simulator once a screen works, using invented household members,
amounts and items. Do not use a real household.

## Capturing and adding

1. On macOS, press Shift-Command-4, then Space, and click the app window. This
   leaves out the menu bar, desktop and notifications.
2. Look at the full-size image for names, email addresses, account details and file
   paths.
3. Re-export it (Preview, File > Export) and save it under
   `public/projects/<slug>/`. Aim for under 300 KB.
4. Add it to the project's record in `src/content/projects.js`:

   ```js
   media: [
       {
           src: "/projects/ion-os/today.png",
           alt: "Today view with three invented tasks",
           width: 1440,
           height: 900,
           caption: "Today planning (synthetic data)",
       },
   ],
   ```

5. Run `npm run test:all`. The build fails if a listed file is missing.

# DARIN — Blueprint Video Player PWA

A lightweight, mobile-first PWA for the DARIN tutorial video player.

## Video file

The player loads `videos/guide.mp4` through `videos/playlist.json`. The MP4 is H.264/AAC and optimized for progressive playback (`moov` atom at the start of the file). Keep the video in this exact location unless you also update the playlist.

## Deploy on GitHub Pages

1. Push the project to the repository's `main` branch.
2. In **Settings → Pages**, choose **GitHub Actions** as the Source.
3. The workflow in `.github/workflows/deploy-pages.yml` deploys the static site.

Use only one Pages publishing source at a time. Do not also select branch publishing when using the workflow above.

## Updating the PWA

When changing the app shell (HTML, CSS, JavaScript, icons, or poster), increment `CACHE_VERSION` in `sw.js` so installed clients replace cached files. Do not add the large MP4 to the service worker precache list; video is fetched directly so byte-range playback can work normally.

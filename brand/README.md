# Sir artwork

[All exports and sizes](exports/manifest.json) · [Portrait](../public/artwork/sir.webp) · [Bow tie](../src/app/icon.svg) · [Social preview](../public/artwork/social.jpg)

![Local campaign](exports/servead/local-900x300.jpg)

## Design

Sir’s original ImageGen portrait uses an ink illustration on a transparent ground. To extend it, keep the same character, tailored black jacket, bow tie, composed smile, stippling, warm highlights and framing from the chest up. Keep lettering and interface elements out of the portrait. The shipping master is a 920 px transparent WebP. Preserve clear space around his face. At small sizes use the bow tie alone.

Use forest green (#143d35) for type and dark fields, ivory (#faf7ed) for paper and gold (#f3bf66) for calls to action. Pair Georgia display type with system sans for controls and monospace for commands. On the site a brief entrance introduces the halftone behind Sir. Only animate the audio bars during requested playback. Respect reduced motion.

## Export and verify

Run `npm ci --ignore-scripts` and `npm run artwork` from the site root with Node 22. The exporter uses the Sharp dependency bundled with this Next.js install, including native optional dependencies. The release set was rendered on macOS with Georgia, Arial and Menlo. Font substitution can change the results. Recheck the rendered copy before distributing. The script replaces the named exports and the website's social preview, checks bounds, dimensions and size, then writes a JSON manifest. It never uploads anything.

- **ServeAd** has three campaigns per placement. The local portrait, terminal and registry variants are available as JPEG files in [900 × 300, 728 × 90, 300 × 250 and 320 × 100](exports/servead). Validate against the provider’s current 2 MB upload limit before use.
- **Wallpapers** include [five desktop and three portrait compositions](exports/wallpaper). Keep the primary icon area clear.
- **Platform artwork** includes a [GitHub preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview), [Google display ad](https://support.google.com/google-ads/answer/1722096), [LinkedIn](https://business.linkedin.com/nl/nl/advertise/ads/ads-guide/single-image-ads) and [X advertising](https://business.x.com/en/help/campaign-setup/creative-ad-specifications-old) landscape image, [X cover and avatar](https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo), [Reddit square](https://www.business.reddit.com/learning-hub/articles/reddit-image-ad-specs), [YouTube banner](https://support.google.com/youtube/answer/10456525), [Discord banner](https://support.discord.com/hc/en-us/articles/360028716472-Server-Banners) and a portrait Stories draft for Instagram and Facebook. Verify current placement, copy and safe zones in the selected campaign preview before use. The artwork does not grant permission to publish, run a campaign or alter billing.

## Website checks

Use a local build and check the home page at 320, 390, 760, 768, 981, 1024 and 1440 px. In the interactive preview, choose each request, advance to its workflow and open the link. Verify the correct YAML is visible after expanding the entry. Search the registry for “git repo”, a nonexistent term and then clear the field. Return to the demo and use the stage controls to review the delegation, result, execution breakdown and replay.

With an English voice available locally, start reading a sample aloud, interrupt playback by changing requests and verify the stop control resets. No microphone should be requested. With no speech support, all transcripts and steps remain available. Repeat using keyboard focus and the reduced-motion preference.

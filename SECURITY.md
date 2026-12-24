# Security

## Supported version

Only the latest version on the `main` branch gets fixes. That is also the version running on GitHub Pages.

## Report a problem privately

Please do not open a public issue for a security problem.

1. Open the **Security** tab of this repository.
2. Choose **Report a vulnerability**.
3. Say what you found, how to repeat it, and what harm it could do.

Only the maintainer can see the report. This is a small hobby project, so a reply may take a week or so. Please allow time for a fix before you share the details.

## What counts

- **In scope:** the game's code, `build.py`, and anything on the game page that could harm a player, such as running someone else's script.
- **Out of scope:** changing your own save, cheating in the game, and problems inside GitHub, jsDelivr or Google Fonts. Please report those to the service itself.

## What the game stores and loads

- There are no accounts, no server, no adverts and no tracking code.
- Your progress and settings are saved only in your own browser.
- The page loads three.js from jsDelivr and fonts from Google Fonts. Those services, and GitHub Pages, can see your IP address, as with any website.

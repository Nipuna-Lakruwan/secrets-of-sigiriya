# Contributing

Thank you for helping. You don't need to write code: history corrections, better Sinhala and bug reports are all useful. Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Report something

Look through the [open issues](../../issues) first, then [open a new one](../../issues/new/choose). There are forms for bugs, history corrections and ideas. For security problems, follow [SECURITY.md](SECURITY.md) instead.

## Change the code

1. Fork the repository and make a branch.
2. Run `python -m http.server 8000` in the folder and open `http://localhost:8000`.
3. Edit the files and reload the page. The [README](README.md#files) says what each file holds.
4. Run `python build.py` to refresh `single/index.html`. Do not edit that file by hand.
5. Play the chapters you changed, and check the browser console for errors.
6. Open a pull request that says what changed and how you tested it. Add a screenshot if it changes how something looks.

For a large change, please open an issue first so we can agree on it.

## Rules for the content

- **History:** give a source. Field notes must be marked Established, Disputed, Chronicle, Unsolved or Invented.
- **Real verses and paintings:** do not copy modern translations, photographs or tracings of the mirror wall poems or the frescoes. Everything here is newly written or drawn.
- **Respect:** Sigiriya is a World Heritage Site and was home to Buddhist monks. Characters stay fully dressed.
- **No downloaded assets:** models, textures and sounds are made by the code.

Code you contribute is shared under the [MIT License](LICENSE). Words and screenshots are shared under [CC BY-SA 4.0](LICENSE-CONTENT.md).

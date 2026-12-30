# FIFTYTWO AI Lab

AI tools for game developers, built by FIFTYTWO. Each project has its own directory.

## [Ойын](oyyn/)

Ойын helps you localize Unity games into Kazakh. The editor checks placeholders, tags, line breaks, and character limits in your browser. Try the four examples with saved AlemLLM responses, or enter your own source text and translation. The editor keeps your text on your device.

The editor interface is in Russian. To translate a new string from English or Russian into Kazakh, follow these steps.

1. Download the [Ойын agent](oyyn/oyyn.json). In TypingMind, select **Agents → Import from JSON** and connect your own model.
2. Enter the source string in the first text box. Leave the translation field empty for a new translation, or paste a draft to revise it.
3. Expand the section below the editor and copy the generated request into a chat with the agent.
4. Paste the response into the translation field to run the checks. Before shipping, review the wording and make sure the text fits in the game.

## Local development

Run this command from the repository root, then open the address it prints in your browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The site needs no build step or additional dependencies. For GitHub Pages, publish from the root of the `main` branch. Use relative links so the site works both under `/ai-lab/` and at the root of a custom domain.

# Contributing Guide

Thanks for your interest in improving Travel Assistant for Disabled People! Contributions are welcome — from bug reports and docs to features.

## Getting Started

- Node.js 18+
- Yarn or npm
- Expo Go app on your device (optional but recommended)

Install dependencies and run:

```bash
npm install
npm start
```

Useful scripts:
- `npm run ios` — start iOS simulator (macOS + Xcode)
- `npm run android` — start Android emulator (Android Studio)
- `npm run web` — run in the browser

## Project Structure (high-level)

- App UI/logic: React Native / Expo (see `App.js`, `PackingScreen.jsx`)
- Voice + Accessibility helpers: various JS modules
- Prototype backend logic: Python example in `app_logic.py`

## Issue Workflow

1. Search existing issues first.
2. Open a new issue with:
   - Clear title and description
   - Steps to reproduce (if bug)
   - Expected vs actual behavior
   - Screenshots/logs if helpful

## Branching Strategy

- `main` — stable branch
- feature branches — `feat/<topic>` (e.g., `feat/voice-search`)
- bugfix branches — `fix/<topic>` (e.g., `fix/accessibility-focus`)

## Commit Messages

Use short, descriptive messages. Conventional Commits are encouraged:

- `feat: add voice command for packing all items`
- `fix: correct haptic feedback mapping`
- `docs: expand README quick start`
- `refactor: simplify matching algorithm`

## Pull Requests

Before opening a PR:
- Ensure it builds: `npm start` (or `npm run web`)
- Test platform(s) you changed (iOS/Android/Web)
- Update docs/README if behavior changes
- Keep diffs focused — separate concerns into multiple PRs

PR checklist:
- Linked issue (if applicable)
- Screenshots for UI changes
- Notes on accessibility impact (if any)
- Tested commands used (e.g., `npm run ios`)

## Code Style & Quality

- Prefer clear, accessible UI and text
- Avoid breaking voice or accessibility flows
- Keep components small and focused
- Add inline comments only where necessary

## Testing the Python Logic (optional)

```bash
python3 app_logic.py
```

Or interactively:

```python
>>> from app_logic import generate_personalized_list, mock_ai_recognition
>>> generate_personalized_list("927624BAD059")
>>> mock_ai_recognition("Passport/ID", "Passport/ID")
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License found in the `LICENSE` file.

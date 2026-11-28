# Changelog

## 0.1.3
- **New name: Cyber Energy Card** (`type: custom:cyber-energy-card`). The old type `custom:energy-house-card` already belongs to another card in the HACS / Marketplace list. **If you used `type: custom:energy-house-card`, change it to `type: custom:cyber-energy-card`** in your dashboard. `custom:energie-casa-card` keeps working as before. The repository and the file name (`ha-energy-house-card.js`) are unchanged, so the resource does not need editing.
- **Security:** the unit shown on the `extras` chips (taken from the entity or the config) is now escaped, so it is always displayed as plain text.

## 0.1.2
- **Registering with HACS / Marketplace.** We are submitting the repository for the official HACS list: the HACS Action validation is now part of the repo, and this release follows it, as the review requires. **No code changes. You do not need to do anything**; if you update, you will see no difference.

## 0.1.1
- **README:** the compact flow is shown animated (`compact-animated.png`: the bands glow and dots and arrows run along them), and the README mentions it; badges for release, downloads, build and licence.
- Documentation only: the card itself is unchanged.

## 0.1.0 (first publication)
- Card `energy-house-card` (also available as `energie-casa-card`): header, tiles, graph (24 h / 7 days), flow diagram, consumers, battery panel, inverters, statistics, editable prices, compact flow and compact statistics.
- **Visual editor** for the whole configuration (entity pickers, consumer list, look), with *Detect sensors automatically*.
- Battery runtime with reserve and shutdown levels (from entities or fixed values) and the backup runtime when the grid is gone.
- 18 test files, no dependencies.

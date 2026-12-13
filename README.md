# Compact List Card
A custom shopping list card for [Home Assistant](https://www.home-assistant.io/).

## How to Install
1. Open the "Marketplace" from Home Assistant Settings.
2. Choose the "Add from link" option in the top right and add [https://github.com/colino17/compact-list-card](https://github.com/colino17/compact-list-card)
3. Install the newly added card in the same manner as any other Marketplace item.

## How to Configure
All settings can be configured via the UI, or via YAML. An example of the latter is below:

```yaml
type: custom:compact-todo-card
entity: todo.shopping_list
title: Shopping List
stores:
  - Costco
  - Superstore
  - Pharmacy
layout: list
show_completed: false
pill_style: bright
```

## Screenshots
<img width="392" height="408" alt="Screenshot_2026-12-13_15-07-39" src="https://github.com/user-attachments/assets/b29f97f5-acef-4c12-8a72-d9db90abc3e3" />

## Disclosure
Claude was heavily used to assist the development of the subject code.

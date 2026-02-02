# Periodic Table Quizzer

An interactive CLI tool for learning and practicing periodic table elements.

## Features

- **Multiple Quiz Modes**:
  - Atomic Number Quiz (Symbol → Number)
  - Name to Symbol Quiz
  - Symbol to Name Quiz

- **Element Group Selection**:
  - 3D series (Scandium-Zinc)
  - Actinoids (Actinium-Lawrencium)
  - Lanthanoids (Lanthanum-Lutetium)
  - 4D series (Yttrium-Cadmium)
  - 5D series (Hafnium-Mercury)
  - Groups 13-18
  - s-block elements

- **Interactive Exploration**: Browse and explore element properties

- **Performance Tracking**:
  - Session statistics
  - Per-element breakdown
  - Response time tracking
  - Accuracy metrics

## Installation

```bash
bun install
```

## Usage

```bash
bun run index.ts
```

## Quiz Interface

Once started, use the following commands:

- **1** - Select element groups to quiz
- **2** - Change quiz mode
- **3** - Start quiz
- **4** - Explore elements
- **5** - View statistics
- **:q** - Quit application

## Data Source

Element data is loaded from `periodic_table.json` containing all 118 known elements.

## Built with

- [Bun](https://bun.sh) - Fast all-in-one JavaScript runtime

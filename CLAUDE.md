# ExOut - AI Photo Object Removal Landing Page

## Project Overview
ExOut is a responsive landing page website for an AI software that allows users to remove unwanted people from photos.

## Tech Stack
- **HTML5**: Semantic markup, accessible elements, FontAwesome 6 icons.
- **CSS3**: Modern layout (Flexbox & Grid), CSS Custom Properties (Variables) for Light/Dark mode themes, responsive design (`@media` queries).
- **JavaScript (ES6+)**: Vanilla JS for theme toggling, hamburger menu drawer, interactive before/after photo demo, and live subscriber tracking with `localStorage` persistence.

## File Structure
```text
ExOut/
├── index.html       # Main semantic markup & layout
├── styles.css       # Design system, light/dark themes, responsive layout
├── script.js       # Dynamic UI interactions & subscriber storage logic
└── CLAUDE.md        # Project guidelines & documentation
```

## Running & Testing
- **Local Browser**: Open `index.html` directly in Chrome, Edge, or Firefox.
- **Local Server**:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Code Style & Development Guidelines
1. **Theming**: Keep theme variables in `:root` (light) and `[data-theme="dark"]` in `styles.css`.
2. **Responsiveness**: Ensure design adapts seamlessly at `<= 992px` (mobile hamburger menu drawer) and `<= 640px` (stacked grid layouts).
3. **Subscriber Storage**: Always synchronize live subscriber form submissions with `localStorage` key `exout_subscribers`.
4. **No Frameworks**: Keep the core lightweight and framework-free using modern native web standards.

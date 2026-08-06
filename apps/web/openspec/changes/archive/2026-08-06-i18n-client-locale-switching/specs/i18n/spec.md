## ADDED Requirements

### Requirement: URL-invisible locale
The system SHALL NOT include a locale segment in any route path. Every existing and future route SHALL resolve to the same URL regardless of the visitor's selected language.

#### Scenario: Root route has no locale prefix
- **WHEN** a visitor requests `/`
- **THEN** the response is served at `/`, not `/en` or `/es`, regardless of the visitor's locale

#### Scenario: Switching language does not change the URL
- **WHEN** a visitor on any route switches language via the language control
- **THEN** the browser's URL bar is unchanged after the switch completes

### Requirement: Server-rendered locale resolution
The system SHALL resolve the active locale on the server for each request, from a persisted preference, defaulting to English when no preference exists, so that Server Components render translated content correctly on first paint without a client-side language flash.

#### Scenario: First-time visitor gets English
- **WHEN** a visitor with no prior locale preference requests any page
- **THEN** the page is server-rendered with English content

#### Scenario: Returning visitor gets their saved language on first paint
- **WHEN** a visitor who previously selected Spanish requests any page
- **THEN** the page is server-rendered with Spanish content on the initial response, without waiting for client-side hydration

### Requirement: Client-triggered locale switch
The system SHALL provide a language-switcher control that lets a visitor change the active locale between English and Spanish without a full page navigation or reload.

#### Scenario: Switching language updates visible content
- **WHEN** a visitor selects the other language from the language-switcher control
- **THEN** translated content on the current page updates to the newly selected language without a full-page reload or navigation to a different URL

#### Scenario: Language preference persists across visits
- **WHEN** a visitor selects a language and later returns in a new browser session
- **THEN** the site renders in the previously selected language on first paint

### Requirement: Typed translation source
The system SHALL provide a single source of translation strings per supported locale (English, Spanish) that components consume through a typed API, and SHALL NOT allow user-facing copy to be hardcoded in component source once this mechanism is in place.

#### Scenario: Missing translation key fails at build/type-check time
- **WHEN** a component references a translation key that does not exist in the message dictionary
- **THEN** the project's type checking reports an error rather than allowing the app to build with a missing string

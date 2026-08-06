## MODIFIED Requirements

### Requirement: Server-rendered locale resolution
The system SHALL resolve the active locale on the server for each request, from a persisted preference, defaulting to English when no preference exists, so that Server Components render translated content correctly on first paint without a client-side language flash. The resolution mechanism SHALL NOT depend on an application route segment (e.g. a `[locale]` dynamic segment) to determine the locale, since routes carry no locale segment per the "URL-invisible locale" requirement.

#### Scenario: First-time visitor gets English
- **WHEN** a visitor with no prior locale preference requests any page
- **THEN** the page is server-rendered with English content

#### Scenario: Returning visitor gets their saved language on first paint
- **WHEN** a visitor who previously selected Spanish requests any page
- **THEN** the page is server-rendered with Spanish content on the initial response, without waiting for client-side hydration

#### Scenario: Root route renders successfully
- **WHEN** a visitor requests `/` with no prior locale preference
- **THEN** the response status is 200 with the home page content, not a 404

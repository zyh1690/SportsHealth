## ADDED Requirements

### Requirement: Context-preserving exercise entry
An exercise entry action SHALL reveal the requested exercise and its complete guidance without requiring the user to search the destination list manually.

#### Scenario: Open an exercise from Today
- **WHEN** a user opens the next exercise from Today
- **THEN** the destination SHALL identify, reveal, and expand the same exercise

#### Scenario: Read guidance on a compact phone
- **WHEN** the requested exercise is revealed between 360 px and 430 px wide
- **THEN** its instructional image SHALL show the complete pose and its purpose, dosage, and expansion control SHALL remain readable and operable

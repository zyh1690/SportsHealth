## MODIFIED Requirements

### Requirement: Responsive readable layout
All primary and detail views SHALL remain readable and operable from 360 px phone width through desktop widths without horizontal page scrolling, overlapping content, forced zoom, cropped instructional poses, or hidden primary section controls.

#### Scenario: Compact phone layout
- **WHEN** a primary flow is rendered between 360 px and 430 px wide
- **THEN** recurring instructional text SHALL be readable, complete exercise poses SHALL be visible, all four Training section controls SHALL fit the viewport, and interactive targets SHALL render at least 44 px in their actionable dimension

#### Scenario: Wide desktop layout
- **WHEN** a content-rich view is rendered at 1024 px or wider
- **THEN** related content SHALL use available width through bounded two-column or multi-column composition while long-form text remains comfortably readable and exercise cards retain a side-by-side image treatment

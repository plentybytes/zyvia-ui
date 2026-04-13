# Feature Specification: Health Records Web UI

**Feature Branch**: `001-health-records-web-ui`
**Created**: 2026-04-03
**Status**: Draft
**Input**: User description: "create a web UI for zyvia-api — health records digitalization system"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Secure Login & Session Management (Priority: P1)

A user (patient, healthcare provider, or administrator) visits the web application
and authenticates with their credentials. After a successful login they are directed
to a role-appropriate home screen. On logout the session is fully cleared and they
are returned to the login screen.

**Why this priority**: Without authentication every other screen is inaccessible.
This is the entry gate for all roles and all subsequent user stories depend on it.

**Independent Test**: Open the app unauthenticated, submit valid credentials, confirm
redirection to the home screen and that the user's name/role is visible. Then log out
and confirm the session is gone and protected pages are no longer reachable.

**Acceptance Scenarios**:

1. **Given** a user is not logged in, **When** they navigate to any protected page,
   **Then** they are redirected to the login screen.
2. **Given** a user is on the login screen, **When** they submit valid credentials,
   **Then** they are redirected to their role-appropriate home screen.
3. **Given** a user submits invalid credentials, **When** the authentication attempt
   fails, **Then** a clear error message is displayed and no session is created.
4. **Given** a logged-in user, **When** they click "Log out", **Then** their session
   is cleared and they are returned to the login screen; navigating back does not
   restore access.
5. **Given** a session token that has expired, **When** the user attempts any action,
   **Then** they are redirected to the login screen with an informative message.

---

### User Story 2 - Browse & View Health Records (Priority: P2)

A logged-in user (patient or provider) can view a paginated list of health records
they are permitted to access. Each record in the list shows key summary information.
Selecting a record opens a detail view with full record information and a link to
download or preview the associated document.

**Why this priority**: Viewing records is the core read-side value of the system.
Patients need it to access their own health history; providers need it to review
patient records.

**Independent Test**: Log in as a patient, navigate to the records list, confirm only
that patient's records appear, open one record, and confirm the full details including
document access are shown. Can be verified without the upload or admin stories.

**Acceptance Scenarios**:

1. **Given** a logged-in patient, **When** they open the records list, **Then** only
   records belonging to that patient are shown.
2. **Given** a logged-in provider, **When** they open the records list, **Then** only
   records within their permitted patient scope are shown.
3. **Given** more records than fit on one screen, **When** the user scrolls to the
   bottom or clicks "Load more", **Then** the next page of records is appended without
   losing the current position.
4. **Given** a record in the list, **When** the user selects it, **Then** a detail
   view opens showing: record type, upload date, uploader identity, and a way to
   access the associated document.
5. **Given** a detail view, **When** the user clicks "Download" or "View document",
   **Then** the document opens or downloads in the browser.
6. **Given** a search/filter control on the records list, **When** the user filters
   by record type, **Then** only matching records are shown.

---

### User Story 3 - Upload a Health Record (Priority: P3)

A logged-in healthcare provider selects a record type, attaches a document file,
and submits it as a new health record for a specific patient. The UI validates the
file before submission and shows clear progress and confirmation feedback.

**Why this priority**: Providers need to digitise records into the system. This is
the primary write-side action and builds on authentication (P1). Patients can use
P2 before this story is complete.

**Independent Test**: Log in as a provider, navigate to the upload form, select a
record type, attach a valid file, submit, and confirm a success message and that
the new record appears in the records list.

**Acceptance Scenarios**:

1. **Given** a logged-in provider, **When** they open the upload form, **Then** they
   can select a patient (or have one pre-scoped), choose a record type from the
   catalogue, and attach a file.
2. **Given** an attached file that exceeds the permitted size or has an unsupported
   type, **When** the user tries to submit, **Then** a validation message is shown
   before any upload occurs.
3. **Given** valid form data, **When** the user submits, **Then** an upload progress
   indicator is shown and the form is non-interactive until the upload completes.
4. **Given** a successful upload, **When** the operation completes, **Then** a
   confirmation message is shown and the user can navigate to the new record or
   upload another.
5. **Given** an upload failure (network error, server rejection), **When** the error
   is received, **Then** a human-readable error message is displayed and the user can
   retry without re-selecting the file.
6. **Given** a patient or admin (non-provider), **When** they navigate to the upload
   surface, **Then** the upload action is not available to them.

---

### User Story 4 - Manage Record Types (Priority: P4)

An administrator can view the full catalogue of health record types, create new
record types, and update the name or status of existing ones. Changes are reflected
immediately in the upload form's record-type selector.

**Why this priority**: Record types are a prerequisite for meaningful uploads, but
the system seeds default types on startup. Admins can extend the catalogue; this
story is not blocking for other roles.

**Independent Test**: Log in as admin, navigate to the record types management page,
create a new record type, confirm it appears in the catalogue and in the upload form's
selector (P3). Can be tested independently of any patient record data.

**Acceptance Scenarios**:

1. **Given** a logged-in admin, **When** they open the record types page, **Then** the
   full catalogue of active and inactive record types is listed.
2. **Given** the admin fills in a name for a new record type and submits, **When** the
   creation succeeds, **Then** the new type appears in the catalogue immediately.
3. **Given** an existing record type, **When** the admin edits its name or toggles its
   active status and saves, **Then** the catalogue reflects the change immediately.
4. **Given** a patient or provider, **When** they navigate to the record types
   management page, **Then** they receive an "access denied" message or are redirected.
5. **Given** a record type name that duplicates an existing one, **When** the admin
   submits, **Then** a clear duplicate-name error is shown and no record is created.

---

### Edge Cases

- What happens when the backend is unreachable? The UI MUST display a connectivity
  error on any page that requires data, not a blank or broken layout.
- What happens when a record's document link has expired? The detail view MUST
  show an "access expired" state with a way to refresh the link.
- What happens when a provider attempts to view a patient record outside their
  permitted scope? The UI MUST show an access-denied message matching the server
  response — never a blank error or crash.
- What happens during file upload if the browser tab is closed? Upload state is lost;
  on return the user starts a fresh upload (no resume required in v1).
- What happens when the records list is empty? An empty-state illustration and
  descriptive message MUST be shown rather than a blank area.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to log in with credentials and receive a session
  scoped to their assigned role (`patient`, `provider`, `admin`).
- **FR-002**: Users MUST be automatically redirected to the login screen when their
  session is absent or expired.
- **FR-003**: The system MUST display health records scoped to the authenticated
  user's permitted access — patients see only their own; providers see only their
  patient scope.
- **FR-004**: Users MUST be able to paginate through the records list without losing
  their current scroll position or filter state.
- **FR-005**: Users MUST be able to filter the records list by record type.
- **FR-006**: Users MUST be able to open a health record detail view showing all
  record metadata and a way to access the associated document.
- **FR-007**: Providers MUST be able to upload a health record document by selecting
  a patient scope, a record type, and attaching a file.
- **FR-008**: The upload form MUST validate file type and size client-side before
  any network request is made.
- **FR-009**: The upload form MUST show upload progress and prevent duplicate
  submissions during an in-flight upload.
- **FR-010**: Administrators MUST be able to view, create, and update health record
  types through a dedicated management page.
- **FR-011**: Role-restricted pages and actions MUST be hidden or blocked for users
  without the required role; the restriction MUST be enforced server-side in addition
  to the UI.
- **FR-012**: All error responses from the backend MUST be translated into
  human-readable messages; raw error codes or stack traces MUST NOT be shown to users.
- **FR-013**: Users MUST be able to log out, which clears all session state and
  redirects to the login screen.

### Key Entities

- **Health Record**: A digitised health document belonging to a patient, categorised
  by a record type, uploaded by a provider. Has an upload date, uploader identity,
  and an associated downloadable document.
- **Record Type**: A named category for health records (e.g., "Blood Test", "X-Ray").
  Has an active/inactive status. Managed by admins; used as a selector in the upload
  form.
- **User Session**: The authenticated identity of the current user, including their
  role and permitted patient scope. Drives what pages and actions are available.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user can log in and reach the records list in under 30
  seconds on a standard broadband connection.
- **SC-002**: A provider can complete a health record upload (select type, attach
  file, submit, receive confirmation) in under 2 minutes for files up to 10 MB.
- **SC-003**: All role-restricted surfaces correctly deny access 100% of the time
  when accessed by an unauthorised role (verifiable via automated tests).
- **SC-004**: The records list loads the first page of results in under 3 seconds on
  a standard broadband connection.
- **SC-005**: The application renders without layout breakage on screen widths from
  320 px to 1920 px across all four user stories.
- **SC-006**: Automated accessibility audit reports zero WCAG 2.1 AA violations on
  all primary screens.
- **SC-007**: 90% of test users can locate and open a specific health record without
  assistance during usability testing.

## Assumptions

- The `zyvia-api` backend is running and reachable at a configured base URL;
  the UI does not manage backend infrastructure.
- User accounts (credentials, roles, patient scopes) are provisioned in the backend;
  the UI does not include a user registration or account-management flow in v1.
- The system seeds 8 default record types on startup (`zyvia-api` seed); admins can
  extend but the UI does not need to handle a zero-types state.
- File types accepted for upload follow the backend's validation rules; the UI will
  reflect these constraints but does not define them independently.
- Mobile native app support is out of scope for v1; the responsive web layout at
  320 px minimum width is the mobile coverage.
- Offline or low-connectivity use cases are out of scope for v1; the UI assumes a
  stable internet connection.
- Password reset and multi-factor authentication are out of scope for v1.
- The UI consumes a generated typed client from the `zyvia-api` OpenAPI spec; the
  client is regenerated whenever the API spec changes.

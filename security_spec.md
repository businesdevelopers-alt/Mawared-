# Security Specification: Mawared ERP Firestore Security Blueprint

## 1. Data Invariants & Zero-Trust Policies
To prevent database tampering, resource leakage, and unauthorized client-side scraping:
1. **User Ownership Isolation**: Every document in `/documents`, `/employees`, `/expenses`, and `/crm` collections must contain an `ownerId` field. Users can only access (create, read, update, delete) documents where the `ownerId` matches their authenticated Google `request.auth.uid`.
2. **Schema and Datatype Enforcement**: Writes must conform strictly to expected keys and types.
3. **Immutability of Key Meta**: Fields such as `createdAt`, `id`, and `ownerId` cannot be changed after creation.
4. **Temporal Security**: Datetime tracking fields such as `createdAt` or `updatedAt` must match `request.time` exactly.
5. **ID Poisoning Guard**: Document path IDs must conform to alphanumeric characters and be of limited length.

---

## 2. The "Dirty Dozen" Threat Payloads
These payloads represent attacker attempts to compromise the Firestore database. All must be successfully blocked and return `PERMISSION_DENIED`:

### Threat Category 1: Identity Spoofing & Escalation
1. **Payload 1 (Forge Owner ID)**: An authenticated user (`user1`) attempts to write a document with `ownerId: "user-attacker-2"`.
2. **Payload 2 (Admin Claim Spoofing)**: A user attempts to create a document with high privileges by injecting fake role/admin properties.

### Threat Category 2: Schema Violations & Shadow Fields
3. **Payload 3 (Shadow Fields)**: Attacker attempts to append unexpected field keys (e.g., `isVerifiedAdmin: true`) to a standard employee payload.
4. **Payload 4 (Type Mismatch)**: Attacker attempts to update an expense `amount` with a string value (e.g., `"one million"`) rather than a double/integer.
5. **Payload 5 (Status Override / Short-circuiting)**: Attacker attempts to update a document in a finalized state to skip workflow steps.

### Threat Category 3: Resource Poisoning & Denial of Wallet
6. **Payload 6 (Document ID Poisoning)**: Attacker attempts to create a document with a massive 2KB ID string containing junk characters to inflate storage queries.
7. **Payload 7 (Excessive String Payload)**: Attacker tries to inject a massive 20MB string into a text-only notes field to cause database latency.
8. **Payload 8 (Negative Financial Values)**: Attacker attempts to save an expense with a negative amount (`amount: -50000`) or employee with a negative salary.

### Threat Category 4: Temporal Deception
9. **Payload 4 (Client Timestamp Deception)**: Attacker tries to inject a hardcoded past or future value for `createdAt` instead of calling `request.time`.

### Threat Category 5: Relations Leakage
10. **Payload 10 (Immutability Violation)**: Attacker attempts to re-assign an existing document's `ownerId` or `id` during update.
11. **Payload 11 (Blanket Collection Retrieval)**: Attacker attempts a blanket query across the entire `/crm` database without configuring a `where("ownerId", "==", uid)` query guard.
12. **Payload 12 (Direct PII Harvesting)**: Attackers seek to access other users' personal records or database references by calling `get()` on target document IDs.

---

## 3. Test Runner Definition: firestore.rules.test.ts
This specification serves in parallel with rules development. All "Dirty Dozen" payloads will return `PERMISSION_DENIED` under the active zero-trust ruleset.

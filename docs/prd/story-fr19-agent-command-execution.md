# Story 2.5: Agent Command Execution from UI

**Epic**: Epic 2 - Real-Time Activity Visualization
**Story ID**: 2.5
**Priority**: HIGH (FR19 - Explicit Functional Requirement)
**Estimated Effort**: 4-5 hours
**Dependencies**: Story 1.2 (Backend WebSocket), Story 2.2 (Agent Detail Panel)

---

## User Story

As a user,
I want to send commands to AIOS agents directly from Virtual Office UI,
so that I can control agents without switching to terminal/CLI.

---

## Acceptance Criteria

1. **Command Input Interface**: Agent detail panel includes command input field (visible when agent is online)
2. **Command Syntax Support**: Users can type AIOS agent commands (e.g., `*help`, `*exit`, `*create-story`, `*backlog-review`)
3. **WebSocket Transmission**: Commands sent via WebSocket to AIOS backend with agent ID and project context
4. **Response Display**: Command responses displayed in activity feed and detail panel with timestamp
5. **Command History**: Up/down arrow navigation through command history (last 20 commands)
6. **Input Validation**: Invalid commands show error message with suggestion (e.g., "Command not recognized. Type *help for available commands")
7. **Activity Logging**: All command executions logged in activity feed with status (success/error)
8. **Security Controls**: Commands validated against allowed list to prevent arbitrary code execution; dangerous commands (e.g., shell access) require confirmation dialog

---

## Predicted Agents

- **@dev**: Primary implementation (UI + backend integration)
- **@architect**: Security architecture for command validation
- **@ux-design-expert**: Command input UX (autocomplete, history navigation)

---

## Quality Gates

**Pre-Commit**:
- Unit tests for command parsing and validation
- Security tests for injection prevention
- Command history state management tests

**Pre-PR**:
- Integration test: UI → WebSocket → AIOS → Response flow
- Security review: Command whitelist validation
- UX testing: Command input ergonomics

---

## Technical Notes

**Command Protocol** (for Architect):
```json
{
  "type": "agent_command",
  "agent_id": "dev",
  "project_id": "project-uuid",
  "command": "*help",
  "timestamp": "2026-02-07T12:34:56Z",
  "user_id": "local-user"
}
```

**Security Considerations**:
- Whitelist-based command validation (no arbitrary shell access)
- Rate limiting: Max 10 commands/minute per user
- Audit log: All commands logged with user context
- Dangerous commands (e.g., `*exit`, destructive operations) require confirmation

**UX Enhancements**:
- Autocomplete: Suggest commands as user types (e.g., "*h" → "*help")
- Slash command support: "/" prefix as alternative to "*"
- Keyboard shortcuts: Ctrl+K to focus command input

---

## Definition of Done

- [ ] Command input field integrated into agent detail panel
- [ ] Commands successfully transmitted via WebSocket to AIOS
- [ ] Command responses displayed in UI within 2 seconds
- [ ] Command history navigable with arrow keys
- [ ] Security validation prevents unauthorized commands
- [ ] All acceptance criteria met and tested
- [ ] Code reviewed and merged

---

**Added by**: Pax (PO) - YOLO Mode
**Date**: 2026-02-07
**PRD Reference**: FR19

### F1 - Equipment catalogue and live availability

- **Description:** lets any user (Staff or students) to browse the inventory (cameras, power-tools, measuring instruments, Etc..) through a catalogue. The inventory can be filtered down to find specific items by equipment type (tools, electronic devices, etc..) and also by usage type (borrow/take-home and maker-space only), and real-time availability can be checked without having to physically visit the desk first.
- **Case Traceability:**
  - Problem 2 - "Students cannot check in advance whether an item is available, so they sometimes visit the desk for nothing."
  - BG1, BG2, Scope-Hints 1 and 2.

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R01** | F1 | FR | The system shall allow borrowers to filter the equipment catalogue by type, take-home policy, and availability. | BG2, Maker-space only vs take-home rules | Catalogue page, related filter bar. |
| **R02** | F1 | FR | The system shall display the current statuses of all items (Available, Reserved, Undergoing-repairs, Checked-out) and if checked-out, expected return date is shown. | BG2, BG1, availability check problem. | Catalog page status icons, Item page |
| **R03** | F1 | NFR | The systems catalogue page shall adjust its layout automatically based on screen-width. showing 3-4 item columns in landscape mode/desktop and 1-2 columns on mobile (portrait) (360px-420px) | BG2 | catalogue page |
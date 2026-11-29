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

### F2 - Online equipment booking/reservation

- **Description:** gives borrowers ability to reserve/book available items for a specific date and loan duration online.
- **Case Traceability:**
  - Problem 2 - "Students cannot check in advance whether an item is available, so they sometimes visit the desk for nothing."
  - BG1, BG2, Scope-Hints 3, Known Constraints 1, and Deliberately Left Open 2 and 3.
 
| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R04** | F2 | FR | The system shall allow only authenticated borrowers to make a reservation request for a specific item on a specific date for both pickup and return within the user's role's max loan period. | BG2, Scope-Hints 3, and Deliberately Left Open 2 and 3 | Date Picker for reservations and viewing the "My Reservations" page. |
| **R05** | F2 | FR | The system shall automatically cancel reservations that were not collected if the borrower does not check the item out within 24 hours of the scheduled pickup time. | BG1, BG2, and Deliberately Left Open 3 | Reservation Status (Cancelled / Expired) |
| **R06** | F2 | NFR | The system shall authenticate users exclusively using the University Identity Management Service instead of storing local passwords. | Known Constraints 1, and Known Stakeholders (University IT) | University Login Screen. |

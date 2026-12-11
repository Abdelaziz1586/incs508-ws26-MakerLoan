### F1 - Equipment catalogue and live availability

- **Description:** lets any user (Staff or students) to browse the inventory (cameras, power-tools, measuring instruments, Etc..) through a catalogue. The inventory can be filtered down to find specific items by equipment type (tools, electronic devices, etc..) and also by usage type (borrow/take-home and maker-space only), and real-time availability can be checked without having to physically visit the desk first.
- **Case Traceability:**
  - Problem 2 - "Students cannot check in advance whether an item is available, so they sometimes visit the desk for nothing."
  - BG1, BG2, Scope-Hints 1 and 2.

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| R01 | F1 | FR | The system shall allow borrowers to filter the equipment catalogue by type, take-home policy, and availability. | BG2, Maker-space only vs take-home rules | Catalogue page, related filter bar. |
| R02 | F1 | FR | The system shall display the current statuses of all items (Available, Reserved, Undergoing-repairs, Checked-out) and if checked-out, expected return date is shown. | BG2, BG1, availability check problem. | Catalog page status icons, Item page |
| R03 | F1 | NFR | The systems catalogue page shall adjust its layout automatically based on screen-width. showing 3-4 item columns in landscape mode/desktop and 1-2 columns on mobile (portrait) (360px-420px) | BG2 | catalogue page |

### F2 - Online equipment booking/reservation

- **Description:** gives borrowers ability to reserve/book available items for a specific date and loan duration online.
- **Case Traceability:**
  - Problem 2 - "Students cannot check in advance whether an item is available, so they sometimes visit the desk for nothing."
  - BG1, BG2, Scope-Hints 3, Known Constraints 1, and Deliberately Left Open 2 and 3.
 
| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| R04 | F2 | FR | The system shall allow only authenticated borrowers to make a reservation request for a specific item on a specific date for both pickup and return within the user's role's max loan period. | BG2, Scope-Hints 3, and Deliberately Left Open 2 and 3 | Date Picker for reservations and viewing the "My Reservations" page. |
| R05 | F2 | FR | The system shall automatically cancel reservations that were not collected if the borrower does not check the item out within 24 hours of the scheduled pickup time. | BG1, BG2, and Deliberately Left Open 3 | Reservation Status (Cancelled / Expired) |
| [modified] R06 | F2 | C | The system shall authenticate users exclusively using the University Identity Management Service instead of storing local passwords. | Known Constraints 1, and Known Stakeholders (University IT) | University Login Screen. |
| [new] R21 | F2 | FR | The System shall not allow borrowers who have any overdue items to place reservation requests before they return all overdue items. | Problem 3, BG3, Scope-Hints 3 and 5 | Reservation Page -> Borrower Eligibility Validation -> Overdue Restriction Message. |

### F3 - Loan Desk Check-Out & Check-In

- **Description:** 
  Loan desk student assistants use this feature to manage borrowed and returned equipment. When equipment is borrowed, the system updates its status to Checked-out. When the equipment is returned, the assistant first checks its condition and records it as Good, Damaged, or Missing Parts. If it's in good condition, the system marks it as Available for the next student who needs it. If it's damaged or has missing parts, the system changes its status to Undergoing-repairs.
- **Case Traceability:**
  - Problem 1 - "Staff often do not know where an item is, who has it, or when it will be returned."
  - BG1, BG3, Scope-Hints (Check-out and check-in at the desk; recording item condition).

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| R07 | F3 | FR | The system shall allow loan desk student assistants to record an equipment check-out by linking a valid reservation or  walk-in request to a verified university borrower. | Problem 1, BG1, Scope Hints (Check-out at the desk). | Loan Desk Page -> Check-Out Form. |
| [modified] R08 | F3 | FR | The system shall allow loan desk student assistants to record the return of equipment and select its physical condition as Good, Damaged, or Missing Parts. | Problem 1, BG1, Scope-Hints 4 | Loan Desk Page -> Check-In Form -> Equipment Condition Selector. |
| [new] R22 | F3 | FR | The system shall automatically change the status of returned equipment to Available if its condition is Good, or to Undergoing-repairs if its condition is Damaged or Missing Parts. | Problem 1, BG1, Scope-Hints 4 | Loan Desk Page -> Check-In Form -> Status Update Logic. |
| [modified] R09 | F3 | FR | The system shall not allow borrowers who have any overdue items from checking out anymore equipment until all previous overdue items are returned. | Problem 3, BG3, Scope-Hints 4 and 5 | Loan Desk Page -> Check-Out Form -> Overdue Restriction Message. |



### F4 - Automated overdue tracking and notifications

- **Description:** This feature keeps track of borrowed equipment and its return deadlines. Students are reminded 24 hours before they need to return their equipment. If a student misses the deadline, the loan is automatically marked as Overdue. The student receives daily reminders and cannot borrow or reserve new equipment until all overdue items are returned. Once equipment is returned, its availability is updated based on its condition.
- **Case Traceability:**
  - Problem 3 - Some students do not return their borrowed items on time or forget about their return deadlines, which requires staff to manually follow up with them.
  - BG1, BG2, BG3.

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [modified] R10 | F4 | FR | The system shall automatically change the loan status to Overdue if the borrower does not return the item by the scheduled return date and time. | Problem 3, BG1, BG3 | My Loans Page, Loan Status. |
| [modified] R11 | F4 | FR | The system shall send a notification through the university's notification interface to remind borrowers 24 hours before their return deadline and every day after the deadline if the item has not been returned. | Problem 3, BG3, Scope-Hints 5 | Notifications Panel, Return Reminders. |
| R12 | F4 | NFR | The system shall update any changes in equipment status in the catalogue within 3 seconds under normal load so users can check the current availability of items. | BG1, BG2 | Catalogue page, Equipment availability status. |


### F5 - Safety briefing and eligibility enforcement

- **Description:** When a borrower tries to reserve or check out safety-restricted equipment, the system first checks if they have valid safety clearance. If not, the request is blocked. This ensures that only qualified borrowers can use dangerous equipment.
- **Case Traceability:**
  - Safety briefing and equipment eligibility rules.
  - University hosting and financial budget constraints.

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [deleted] R13 | F5 | FR | The system shall block any reservation or check-out attempt made by a borrower if they do not have an active safety briefing clearance for the corresponding safety-restricted equipment category. | Safety briefing and equipment eligibility rules. | Equipment page, reservation page and safety clearance warning message. |
| [deleted] R14 | F5 | FR | The system shall allow authorized staff or safety officers to record or revoke a borrower's safety briefing clearance for specific equipment categories. | Occupational safety and staff responsibilities. | Staff dashboard, borrower profile and safety clearance management page. |
| [deleted] R15 | F5 | C | The system shall be hosted on university IT-approved infrastructure using open-source or zero-license-cost software components to remain within the allocated financial budget. | University hosting and financial budget constraints. | Deployment configuration and software dependencies. |

### F6 - Equipment usage and asset tracking

- **Description:** Gives access to the markerspace manager and authorized finance staff to generate reports on the equipment usage, overdue, and item conditions. Also, it links every item to its university's finance asset ID.
- **Case Traceability:**
  - Known Constraints 2: "The finance department already keeps a register of the university's assets."
  - BG1, BG3, Scope-Hints 6, Known Stakeholders, Mr. Jonas Richter, Mr. Paul Becker, and Deliberately Left Open 7.

| Req ID | Feature | Type | Requirement Statement | Case Source | Prototype Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [new] R16 | F6 | FR | The sysstem shasll generate an end of semester usage report for the makerspace  manager, containing the total loans per item, periods of peak demands, overdue, and damaged items. | Scope-Hints 6, Known Stakeholders (Mr. Jonas Richter) |Manager dashboard -> Usage Reports page. |
| [new] R17 | F6 | C | Every equipment record shall be stored and mapped to its coorresponding university  finance asset ID. | known constraints 2, Known  stakeholders Mr. Paul Becker and deliberately Leeft open 7 | Equipment Detail Page/Admin  inventory Form -> Finance Asset ID Field |
| [new] R18 | F6 | FR | tthe system shall allow the makerspace manager and authorized finance staff to filter usege  reports by date range  semester, and equipment category. | Scope-Hints 6, Known Stakeholders (Mr. Jonas Richter, Mr. Paul Becker) | Utilization  Reports Page -> Report Filter bar. |
| [new] R19 | F6 | FR | The system shall  allow the makerspace manager  and authorized finance staff to export  generated utilization and asset reports in the CsV and the Pdf formats. | Scope-Hints 6 known Constraints 2, Known Stakeholders (Mr. Jonas Richter, Mr. Paul Becker) | Utilization reports Page -> Export Report Button. |
| [new] R20 | F6 | FR | The system shall  restrict  access to usage report generation  and fnance asset ID mapping exclusively to users with the Makerspace Manager or Finance Staff role. | Known Constraints 1 and 2, known stakeholders (Mr. Jonas richter, Mr. Paul becker, university IT) | Role Based  Access Control -> Utilization Reports Page. |

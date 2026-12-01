# UI/UX Layouts & Design System — Student Management System

This specification extends the existing visual language in `src/App.jsx` and `src/StudentDetails.jsx` across all screens and states of the Student Management System.

---

## 1. Design Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| **Primary Brand** | `#124a39` | Primary buttons, brand mark, sign-out link |
| **Primary Hover** | `#0a3629` | Button hover state |
| **Banner / Badge Dark** | `#143e33` / `#16372b` / `#142d23` | Headings, hero badge background |
| **Mint Accent** | `#d9f3e6` | Student count pill text |
| **Muted Text** | `#506358` | Labels, descriptions, loading status |
| **Surface / Card** | `#ffffff` | Cards, header bar, modals |
| **Border Subtle** | `#dfe7e1` / `#e3e8e4` / `#e8ede9` | Card borders, header divider, `<dl>` divider |
| **Radii** | `rounded-2xl` (cards/banners), `rounded-xl` (avatars/brand), `rounded-lg` (buttons) | Consistent soft geometry |
| **Container** | `max-w-6xl mx-auto px-5 sm:px-8` | Page content alignment |

---

## 2. Screen Layouts

### 2.1 Global App Shell (Header + Main)
```
+-----------------------------------------------------------------------+
| [S] Student Management                                     [Sign out] |
+-----------------------------------------------------------------------+
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |  Student directory                             ( 24 students )  |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  [ Main Content Area: Toolbar / Grid / Notice ]                       |
|                                                                       |
+-----------------------------------------------------------------------+
```

### 2.2 Student Directory (Admin & Teacher View)
- **Banner**: `Student directory` title + total count pill (`24 students`).
- **Toolbar (V1.0)**: Search input (`Search by name or roll number…`), Department filter dropdown, and `+ Add student` primary button (Admin only).
- **Grid**: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3` of `StudentDetails` cards.

```
+-----------------------------+  +-----------------------------+  +-----------------------------+
| [A]  Aarav Sharma           |  | [P]  Priya Nair             |  | [R]  Rohan Verma            |
|-----------------------------|  |-----------------------------|  |-----------------------------|
| Department   Computer Sci.  |  | Department   Electronics    |  | Department   Mechanical     |
| Roll number  CS-2026-001    |  | Roll number  EC-2026-014    |  | Roll number  ME-2026-008    |
+-----------------------------+  +-----------------------------+  +-----------------------------+
```

### 2.3 Student Personal Profile (`ROLE_STUDENT`)
- **Banner**: `My academic profile` (no directory count pill).
- **Content**: Single `StudentDetails` card + (in Phase 2/3) tabbed sections below for **Enrolled Courses**, **Attendance**, and **Grades**.

```
+-----------------------------------------------------------------------+
|  My academic profile                                                  |
+-----------------------------------------------------------------------+
|  +-----------------------------+                                      |
|  | [A]  Aarav Sharma           |   [Courses]  [Attendance]  [Grades]  |
|  |-----------------------------|   +-------------------------------+  |
|  | Department   Computer Sci.  |   | CS101  Data Structures   94%  |  |
|  | Roll number  CS-2026-001    |   | CS102  Algorithms        91%  |  |
|  +-----------------------------+   +-------------------------------+  |
+-----------------------------------------------------------------------+
```

### 2.4 Add / Edit Student Drawer or Modal (Admin)
- **Trigger**: `+ Add student` button or card `Edit` action.
- **Fields**: Full Name (required), Roll Number (required, unique), Department (select), Email (optional/unique), Link User Account (optional search/select).
- **Actions**: `Cancel` (secondary) and `Save student` (`#124a39` primary). Inline field errors shown below invalid inputs.

---

## 3. System State Matrix

Every view must render an explicit, accessible state:

| State | Trigger | UI Representation | Primary Action |
| :--- | :--- | :--- | :--- |
| `loading` | Initial fetch | `role="status"` muted text (`Loading student records…`) or skeleton cards | None |
| `sign-in` | `401` | Notice card: *Sign in to continue* | `Sign in` link (`/login`) |
| `forbidden` | `403` on both endpoints | Notice card: *Access restricted* | None |
| `unlinked` | `404` `PROFILE_NOT_LINKED` | Notice card: *No academic profile linked* | Contact admin message |
| `empty` | `200` with `[]` | Notice card: *No students found* | `+ Add student` (Admin) or Clear filters |
| `error` | Network / `5xx` | `role="alert"` card: *Student records are unavailable* | `Try again` button |

---

## 4. Responsive & Accessibility Checklist
- **Mobile (`< 640px`)**: Single-column card stack (`grid-cols-1`), `px-5`, touch targets `min-h-10` (40px+).
- **Tablet (`640px–1023px`)**: 2-column grid (`sm:grid-cols-2`).
- **Desktop (`>= 1024px`)**: 3-column grid (`lg:grid-cols-3`) capped at `max-w-6xl`.
- **Keyboard & Screen Readers**: All interactive controls have `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]`; decorative avatars use `aria-hidden="true"`.

# Shared UI
- Nav owns current route, expanded Radix menu and bottom navigation.
- Button uses the shadcn-style asChild pattern with Radix Slot. Modal wraps Radix Dialog for accessible focus and Escape. Components are locally styled, with no shadcn CLI dependency.
- Contact, Invite and the simulation notice share business copy.
- VisitForm is shared by the hero, reservation route and plan editor.
- Browse combines category and text search with a keyboard viewer.
- Plan owns three view controls, the shared table inspector and mobile sheet.
- Viewer hosts dynamic loading and recovery. Room owns camera, lighting and picking.
- Checkout uses React Hook Form and Zod for details and guards review and confirmation.

# Virtual File System — Terminal Content

Edit this file to update the terminal's virtual files. Each file is shown when the user types `cat <filename>`.

---

## `readme.txt`
The default file shown when the terminal boots or user runs `cat readme.txt`.

```
============================================
MATILDES INDUSTRIES (TM) TERMLINK PROTOCOL
============================================

> ENTER PASSWORD NOW

ATTENTION: This terminal is property of MATILDES Industries.
Unauthorized access is prohibited and will be prosecuted
under the Privacy Act of 2044.

For assistance, type 'help' at the command prompt.

System Status: OPERATIONAL
Last Login: [AUTO - current date]
```

---

## `about.txt`
Personal bio / personnel file. Shown with `cat about.txt`.

```
============================================
              PERSONNEL FILE
============================================

NAME: [Your name]
CLEARANCE: LEVEL [1-5]
STATUS: ACTIVE

SKILLS:
- [Skill 1]
- [Skill 2]
- [Skill 3]

LOCATION: [City, Country]
TIMEZONE: [e.g. Europe/Lisbon]

NOTES:
"[Quote or bio text]"
                    - [Attribution]

CLASSIFICATION: [PUBLIC / CONFIDENTIAL]
```

---

## `contact.txt`
Contact information. Shown with `cat contact.txt`.

```
============================================
              CONTACT TERMINAL
============================================

EMAIL: [email address]
GITHUB: [github.com/username]
LINKEDIN: [linkedin.com/in/username]

[UNENCRYPTED CHANNEL - USE AT OWN RISK]
```

---

## `projects.txt`
List of projects. Shown with `cat projects.txt`.

```
============================================
              PROJECT DATABASE
============================================

[01] [Project Name]
     Status: [ACTIVE / CURRENT / ARCHIVED]
     Desc: [Short description]

[02] [Project Name]
     Status: ACTIVE
     Desc: [Description]

[03] [Project Name]
     Status: ACTIVE
     Desc: [Description]

> USE 'cat <filename>' FOR DETAILS
```

---

## `secrets.txt`
Easter egg / locked file. Shown with `cat secrets.txt`.

```
============================================
              [REDACTED]
============================================

ACCESS DENIED - CLEARANCE INSUFFICIENT

MATILDES INDUSTRIES (TM) TERMLINK PROTOCOL
COPYRIGHT 2044 MATILDES INDUSTRIES
-- END OF FILE --
```

---

# How to Update

1. Open `src/components/Terminal.tsx`
2. Find the `fileSystem` object near the top
3. Edit the content of each file (keep the `===` borders for consistency)
4. Save and rebuild: `npm run build && npm run start`

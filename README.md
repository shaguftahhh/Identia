# 🪪 IDentia

> **Every student has a story. This is where it gets a card.**

```text
┌──────────────────────────────────────┐
│  IDENTIA             STUDENT PROJECT │
│  ┌────────┐  Name    : IDentia       │
│  │  ◕‿◕   │  Course  : Web Design    │
│  │  /||\  │  Skills  : HTML CSS JS   │
│  └────────┘  Status  : In progress   │
│  ║▌║█║▌│║▌║▌█║  Valid : while curious│
└──────────────────────────────────────┘
```

## The problem
An ID card is often the first thing a college gives you, yet making one by hand is repetitive and easy to get wrong.

## The idea
Don't fill in a form. **Watch your identity being made.** Each answer lands on a live card, and the finished one slides out of an on-screen printer.

## A card's journey
`Hello` → `Your course` → `Your photo` → `Your style` → `Printed`

## What makes it different
| Ordinary generator | IDentia is designed to |
|---|---|
| Long form | Ask one small group of questions at a time |
| Flat preview | Tilt, flip and swing on a lanyard |
| One template | Offer six designs |
| One card at a time | Also build a whole class from a CSV |

## Try it
1. Open the project folder in VS Code.
2. Open `index.html` in a browser (internet needed for libraries and fonts).
3. Select **Create my ID**.

## Under the hood
HTML, CSS, vanilla JavaScript, html2canvas, qrcodejs and JSZip.

## Build log
- [ ] Studio and live card
- [ ] Guided steps and photo editor
- [ ] 3D card, lanyard and printer finale
- [ ] Export, saved cards and batch mode

## Objectives
- Generate digital student ID cards.
- Reduce manual ID card design work.
- Provide a simple, easy-to-use interface.

## How it works
1. **Enter details:** name, course and student ID.
2. **Upload a photo:** then zoom and position it.
3. **Choose a design:** pick a style you like.
4. **Preview the card:** check every detail.
5. **Download or print:** save the finished card.

## Requirements
**Software:** HTML, CSS, JavaScript, Visual Studio Code, a web browser

**Hardware:** computer or laptop, at least 4 GB RAM, keyboard and mouse

## Test checklist
| Test | Expected result | Passed |
|---|---|---|
| Leave the name empty | A clear message asks for it | ☐ |
| Upload a non-image file | The file is refused with a reason | ☐ |
| Type a very long name | It stays inside the card | ☐ |
| Refresh the page | Saved cards are still there | ☐ |
| Download the card | The image matches the preview | ☐ |
| Open on a phone | No sideways scrolling | ☐ |

## Troubleshooting
- **Fonts or download not working:** check your internet connection.
- **Photo won't upload:** use a JPG or PNG under 2 MB.
- **Colours missing in print:** turn on "Background graphics" in print settings.

## What's next
- QR scan that shows whether a card is valid or expired
- College admin login
- Digital wallet style card for phones
- Regional language support

## Good to know
Photos stay on your device. Saved cards live in this browser, so delete them on a shared computer. IDentia cards are a demo, not official identification.

## Made by
**Syed Shaguftah Mahnoor** and **Bernice Alia Rodrigues**  

*We built IDentia so every student can see their name, face and story come together in one card they are proud to carry.*

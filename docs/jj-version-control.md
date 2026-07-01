# Jujutsu (jj) — Version Control ยุคใหม่บน Git Repo เดิม

> **"ทำให้การย้อนกลับเป็นเรื่องปกติ ไม่ใช่ทางออกฉุกเฉิน"**

---

## 📌 jj คืออะไร

**Jujutsu** (jj) เป็นเครื่องมือ version control ที่รันบน Git repository เดิม โดยไม่ต้องย้ายหรือเปลี่ยน workflow ของทีม เบื้องหลังยังเป็น `.git` ปกติ ยัง push ขึ้น GitHub ได้เหมือนเดิม

| | Git | jj |
|---|---|---|
| Staging Area | ✅ `git add` | ❌ ไม่มี — auto-snapshot |
| Undo | `git reflog` (เดา hash เอา) | `jj undo` (ย้อน operation ไหนก็ได้) |
| Conflict | rebase ค้างกลางทาง | เก็บใน commit แก้ทีหลังได้ |
| History | linear / merge | operation log จดทุกคำสั่ง |
| Push | `git push` | `jj git push` |

---

## 🚀 ติดตั้ง

```bash
# ดาวน์โหลด binary ล่าสุด
curl -sL "https://api.github.com/repos/jj-vcs/jj/releases/latest" | \
  grep "browser_download_url.*linux.*x86_64.*musl" | cut -d '"' -f 4 | \
  xargs curl -sL -o /tmp/jj.tar.gz

tar xzf /tmp/jj.tar.gz -C /tmp
sudo cp /tmp/jj-*/jj /usr/local/bin/jj   # หรือ ~/.local/bin/jj
jj --version
```

---

## ⚡ เริ่มใช้ในโปรเจกต์นี้

```bash
cd ~/projects/bangkok-pos

# 1. Init jj บน git repo เดิม (ครั้งเดียว)
jj git init

# 2. Track remote branch
jj bookmark track main --remote=origin

# 3. ตั้งชื่อ + email (ครั้งเดียว)
jj config set --user user.name "Dr.solodev"
jj config set --user user.email "drsolodev@gmail.com"

# 4. ดู log แบบ jj
jj log
```

---

## 🧪 ผลทดสอบจริง — 1 ก.ค. 2026

### 1. Auto-Snapshot (ไม่มี Staging)

```bash
# git status →  M src/server/auth/config.ts  (ยังไม่ add)
# jj init → auto-snapshot เป็น commit ทันที!
```

```
@  ynxmzmov drsolodev@gmail.com 2026-07-01 18:26:46 928c1d9b
│  fix: remove PrismaAdapter from auth config
○  qwsppmzo drsolodev@gmail.com 2026-06-29 14:10:36 main* 6ddf77dc
│  feat: add custom login page (Thai UI, dark theme)
```

**ไม่มี `git add` อีกต่อไป** — jj เก็บทุกอย่างที่แก้ไว้ใน commit อัตโนมัติ

### 2. jj undo — ย้อนคำสั่งไหนก็ได้

```bash
jj describe -m "fix: remove PrismaAdapter from auth config"
jj undo   # ← กลับมาก่อน describe ทันที!
```

```
$ jj op log
@  undo: restore to operation d81fb89789cf   ← jj undo
○  describe commit 31d5e8e4                   ← jj describe
○  snapshot working copy                      ← auto-snapshot
○  import git head                            ← jj git init
```

**ไม่ต้องเดา commit hash อีกต่อไป** — `jj op log` จดทุก operation

### 3. Git ยังใช้ได้ปกติ

```bash
git log --oneline
# 6ddf77d feat: add custom login page (Thai UI, dark theme)
# 5f0e850 docs: replace README with Thai docs
# 6be80f7 Phase 1: Docker DB up, Prisma sync...
```

**git กับ jj อยู่ด้วยกันได้** — ไม่ต้องเลือกอย่างใดอย่างหนึ่ง

---

## 📖 คำสั่งที่ใช้บ่อย

| คำสั่ง | เทียบเท่า Git | หมายเหตุ |
|--------|--------------|----------|
| `jj log` | `git log --oneline` | แสดงแบบ graph + change ID |
| `jj show` | `git show` | ดู diff ของ commit ปัจจุบัน |
| `jj describe -m "msg"` | `git commit -m "msg"` | ไม่ต้อง add ก่อน |
| `jj undo` | — | ย้อน operation ล่าสุด |
| `jj op log` | `git reflog` | จดทุก operation |
| `jj bookmark track main --remote=origin` | `git branch --set-upstream-to` | sync remote |
| `jj git push` | `git push` | push ขึ้น remote |
| `jj git fetch` | `git fetch` | ดึงจาก remote |
| `jj new` | `git checkout -b` | สร้าง changeset ใหม่ |
| `jj abandon` | `git branch -D` | ทิ้ง changeset |
| `jj squash` | `git rebase -i` (squash) | รวม commits |
| `jj metaedit --update-author` | `git commit --amend --author` | แก้ author |

---

## 🔄 Workflow ประจำวัน

```bash
# เริ่มงานวันใหม่ — fetch + merge
jj git fetch
jj bookmark move main --from main@origin   # fast-forward

# แก้ไขไฟล์... (ไม่ต้อง add)
vim src/server/auth/config.ts

# jj auto-snapshot ให้แล้ว — แค่ describe
jj describe -m "feat: add Google OAuth provider"

# อยากแก้ message?
jj describe -m "feat: add Google OAuth + Apple Sign In"
# หรือ
jj undo   # ← กลับไปก่อน describe

# Push
jj git push
```

### แก้ conflict แบบ jj

```bash
# jj ไม่หยุดกลางทางเวลา rebase
jj rebase -d main

# ถ้ามี conflict → jj เก็บไว้ใน commit ให้กลับมาแก้ทีหลัง
jj log   # ← จะเห็นเครื่องหมาย conflict ใน changeset

# แก้ conflict เมื่อพร้อม
jj resolve   # ← interactive แก้ทีละไฟล์
```

---

## ⚠️ ข้อควรระวัง

| เรื่อง | รายละเอียด |
|--------|-----------|
| Pre-1.0 | ไฟล์ format อาจเปลี่ยนในอนาคต (ตอนนี้ v0.42.0) |
| ความเร็ว | ไม่ได้เร็วกว่า git — จุดขายคือ safety + simplicity |
| jj_tui | TUI สำหรับดู commit graph — `faldor20/jj_tui` (คนละโปรเจกต์กับ `idursun/jjui`) |
| ทีม | ใช้คนเดียวได้ ไม่ต้องให้ทั้งทีมย้าย — jj กับ git อยู่ด้วยกันได้ |

---

## 📚 อ้างอิง

- [jj-vcs.github.io](https://jj-vcs.github.io/jj/) — Official docs
- [GitHub: jj-vcs/jj](https://github.com/jj-vcs/jj) — Source code
- [GitHub: faldor20/jj_tui](https://github.com/faldor20/jj_tui) — TUI interface
- ผู้สร้าง: Martin von Zweigbergk (@Google, ไม่ใช่ผลิตภัณฑ์ทางการของ Google)

---

> **"สิ่งที่ jj ทำคือทำให้การย้อนกลับเป็นเรื่องปกติในทุกขั้นตอน"**
>
> — บทความ Community (ก.ค. 2026)

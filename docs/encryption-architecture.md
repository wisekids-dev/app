# Wise Kids Center — Option C encryption design (draft for review)

Status: design draft in branch `option-c`. Not in the demonstration. Not implemented yet.

## Goal
Every sensitive record the app stores on the iPad is encrypted by the app (AES-256-GCM, browser Web Crypto),
in addition to the iPad's own device encryption. $0, no servers.

## Keys
| Key | What it is | Where it lives |
| --- | --- | --- |
| Data key (DK) | Random AES-256-GCM key, made once with `crypto.subtle.generateKey` | Never stored in the clear. Stored only *wrapped* (encrypted) twice: by the password key and by the recovery key |
| Password key | PBKDF2-SHA-256, 600,000 rounds, random 16-byte salt, from the director's **unlock password** (at least 10 characters; not the 6-digit PIN) | Derived when she types it; never stored |
| Recovery key | 24 random characters (≈120 bits), printed once on paper | Only on paper. Derives a second key that also unwraps DK |
| Session | DK unwrapped as a **non-extractable** CryptoKey | Memory only; gone on lock, reload, Safari close or iPad restart |

Every record: fresh random 12-byte nonce, additional data = store + record id + format version, so a record cannot be
swapped or moved undetected. File format `WKENC1` versioned; a wrong password or a changed byte fails to decrypt and nothing is deleted.

## What is encrypted
Roster, children, guardians, addresses, phones, emergency contacts, pickups and restrictions, medical and allergy notes,
custody notes, registrations, signatures, uploaded documents and their names, attendance, daily reports, billing,
payments, CCAP, activity history, templates' filled values. Backups and child files stay encrypted as today.

## What stays readable (and why)
Format version, record ids (random codes), counts, sizes, timestamps of saving, the language choice, the lock timer,
and the app code itself (public). These let the app know a locked store exists without revealing who is in it.

## Daily routine
1. Morning: she opens the app and types the unlock password once.
2. Parents use the check-in screen all day; staff screens stay behind the PIN as today.
3. After the chosen idle time (default: closing time, or 8 hours) or a Safari restart, the app locks fully;
   check-in shows "Ask the director to unlock" until she types the password again.
4. Work in progress (an open registration, a signature) is saved encrypted before locking; nothing typed is lost.

## Decisions that need your approval (risk of data loss or daily change)
1. **After any Safari restart, reload or iPad restart, check-in is unavailable until she types the password.**
2. **If both the password and the recovery key are lost, the encrypted records cannot be opened by anyone.**
   Only the encrypted backups (their own password/recovery key) could restore them. There is no backdoor.

## Migration (fictional rehearsal first)
Verified encrypted backup → storage check → encrypt a copy → decrypt every record and compare SHA-256 with the original,
documents by their original checksum → only then switch → the plain copy is removed only after you authorize it.
An interruption before the switch leaves the plain records in charge; after it, the encrypted ones. Browsers cannot
guarantee that deleted data is physically erased from flash storage; device encryption covers that remainder.

## Limits
Encryption at rest does not protect anything from someone holding the iPad while it is unlocked. Device passcode,
auto-lock, Guided Access and Safari Web Inspector off remain necessary.

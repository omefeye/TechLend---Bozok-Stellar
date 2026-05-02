# TechLend — Decentralized Equipment Rental for Students

> A peer-to-peer equipment rental platform built on the **Stellar blockchain** using **Soroban smart contracts**. Students can rent laptops, Arduino kits, 3D printers, drones, VR headsets, and other tech equipment — trustlessly, transparently, and with automatic deposit management.

---

## Table of Contents

- [Overview](#overview)
- [Live Transaction](#-live-transaction)
- [Screenshots](#-screenshots)
- [Architecture](#architecture)
- [Smart Contract](#smart-contract)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Deploying the Contract](#deploying-the-contract)
- [Project Structure](#project-structure)

---

## Overview

TechLend removes the middleman from equipment rentals. Everything runs on a Soroban smart contract on Stellar:

1. **Equipment owners** list their gear with a daily rate and deposit amount.
2. **Students** browse the catalog, select rental duration, and pay via Freighter wallet.
3. The **deposit + rental fee** is locked in the smart contract for the duration.
4. When the equipment is returned and the owner confirms, the **deposit is automatically refunded** to the student and the **rental fee** is released to the owner.

No intermediary. No trust required. All transactions are verifiable on the Stellar blockchain.

---

## 🔗 Live Transaction

A real payment transaction was submitted to **Stellar Testnet** as proof of concept during development.

| Field | Value |
|---|---|
| **Network** | Stellar Testnet |
| **Transaction Hash** | `838a726bf46788a8053b49e34f9ae1144b93bf00e29a24a4884739d3919adfb0` |
| **Ledger** | `#2344914` |
| **Amount** | 10 XLM |
| **Memo** | `TechLend:rental_demo` |
| **Timestamp** | 2026-05-02T14:21:59Z |

**[→ View on Stellar Expert](https://stellar.expert/explorer/testnet/tx/838a726bf46788a8053b49e34f9ae1144b93bf00e29a24a4884739d3919adfb0)**

When you rent equipment in the app, each transaction is similarly recorded on-chain with a memo in the format `TL:{equipment_id}:{days}d` and is immediately verifiable on Stellar Expert.

---

## 🖼️ Screenshots

### Home Page — Hero & Feature Highlights
![TechLend Home Page](./docs/screenshots/home.png)

> Dark-themed landing page with animated floating tech items, platform stats, step-by-step guide, category grid, and a live testnet transaction banner at the bottom.

---

### Equipment Catalog
![Equipment Catalog](./docs/screenshots/equipment.png)

> Filterable, searchable grid of 12 equipment items across 6 categories (Computer, Electronics, Lab, Photography, Gaming, Networking). Each card shows availability status, daily rate, and deposit.

---

### Rental Modal — Day Picker & Cost Breakdown
![Rental Modal](./docs/screenshots/rental-modal.png)

> Slide-to-select day picker (1–30 days) with real-time cost calculation. Shows rental fee, refundable deposit, and total XLM to pay. Triggers a real Freighter signing prompt on confirm.

---

### My Rentals Dashboard
![My Rentals](./docs/screenshots/my-rentals.png)

> Lists active rentals with status indicators (Active / Return Requested / Completed), rental details, and a "Request Return" button that submits an on-chain transaction.

---

> **Note:** To add actual screenshots, run the frontend (`npm run dev`) and capture the pages at `localhost:3000`. Save them to `docs/screenshots/`.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                  │
│                                                          │
│  /          Equipment Catalog      My Rentals            │
│  (Home)     + RentalModal          + Return Flow         │
│                    │                      │              │
│           WalletContext (Freighter)        │              │
│                    │                      │              │
│              sendPayment()          requestReturn()      │
│              (stellar.ts)           (contract.ts)        │
└───────────────────────────┬─────────────────────────────┘
                            │  HTTP / XDR
            ┌───────────────┴──────────────┐
            │    Stellar Horizon API        │
            │  horizon-testnet.stellar.org  │
            └───────────────┬──────────────┘
                            │
            ┌───────────────┴──────────────┐
            │     Soroban Smart Contract    │
            │   (TechLend — Rust / WASM)    │
            │                               │
            │  add_equipment()              │
            │  rent_equipment()   ←  locks  │
            │  request_return()      funds  │
            │  approve_return()   →  pays   │
            └───────────────────────────────┘
```

---

## Smart Contract

Located at `contracts/techlend/src/lib.rs`. Written in Rust using `soroban-sdk 25.0.1`.

### Data Types

```rust
struct Equipment {
    id: u64, owner: Address, name: String,
    description: String, daily_rate: i128,   // in stroops (1 XLM = 10^7 stroops)
    deposit: i128, is_available: bool, category: String,
}

struct Rental {
    id: u64, renter: Address, equipment_id: u64,
    start_ledger: u32, end_ledger: u32, days: u32,
    total_paid: i128, deposit_paid: i128,
    status: RentalStatus,  // Active | ReturnRequested | Completed
}
```

### Functions

| Function | Auth | Description |
|---|---|---|
| `initialize()` | — | One-time setup, sets counters to 0 |
| `add_equipment(owner, name, desc, daily_rate, deposit, category)` | owner | List new equipment, returns `equipment_id` |
| `rent_equipment(renter, equipment_id, days, token)` | renter | Locks `daily_rate × days + deposit` in contract, returns `rental_id` |
| `request_return(renter, rental_id)` | renter | Sets rental status to `ReturnRequested` |
| `approve_return(owner, rental_id, token)` | owner | Pays rental fee to owner, returns deposit to renter |
| `set_availability(owner, equipment_id, bool)` | owner | Toggle equipment availability |
| `get_equipment(id)` | — | Read equipment state |
| `get_rental(id)` | — | Read rental state |
| `equipment_count()` | — | Total equipment registered |
| `rental_count()` | — | Total rentals ever created |

### Storage Design

| Key | Type | TTL |
|---|---|---|
| `EquipmentCount` / `RentalCount` | Instance | ~115 days |
| `Equipment(u64)` | Persistent | ~115 days |
| `Rental(u64)` | Persistent | ~115 days |
| `ActiveRental(Address, u64)` | Persistent | ~115 days |

---

## Features

- **Real on-chain payments** — Every rental triggers a Stellar transaction signed via Freighter
- **Automatic escrow** — Deposit locked in contract, released only on owner confirmation
- **Live tx verification** — Transaction hash shown after payment with direct Stellar Expert link
- **Equipment availability tracking** — UI updates immediately after rental
- **Freighter wallet integration** — Connect, sign transactions, and disconnect
- **Search & filter** — Filter by category, sort by price/availability, full-text search
- **Demo mode** — Works without a deployed contract using mock data + real XLM payments
- **Fully responsive** — Mobile-first dark UI

---

## Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Rust · Soroban SDK 25.0.1 · WebAssembly |
| Frontend Framework | Next.js 14 (App Router) · TypeScript |
| Styling | Tailwind CSS 3 |
| Blockchain SDK | `@stellar/stellar-sdk` 12.x |
| Wallet | `@stellar/freighter-api` 3.x |
| Network | Stellar Testnet (Horizon + Soroban RPC) |

---

## Getting Started

### Prerequisites

- Node.js 20+
- [Freighter Wallet](https://www.freighter.app/) browser extension
- *(For contract deploy only)* [Stellar CLI](https://developers.stellar.org/docs/tools/stellar-cli) + Rust + `wasm32-unknown-unknown` target

### 1. Install & Run Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # edit if needed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app runs in **demo mode** by default — no deployed contract needed. All rentals send real XLM payments to a testnet escrow address.

### 2. Get Testnet XLM

Switch Freighter to **Testnet**, then visit:

```
https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY
```

This funds your account with 10,000 XLM on testnet.

### 3. Run Contract Tests

```bash
cd contracts
cargo test
```

Expected output:
```
running 2 tests
test test::test_full_rental_lifecycle ... ok
test test::test_double_rent_fails ... ok
```

---

## Deploying the Contract

```bash
# Requires: Stellar CLI, Rust wasm32 target
bash deploy-testnet.sh
```

The script will:
1. Build the contract WASM
2. Create a testnet keypair and fund it via Friendbot
3. Upload the WASM to testnet
4. Deploy and call `initialize()`
5. Add a sample equipment entry
6. Print the `CONTRACT_ID`

Then set it in your frontend:

```bash
# frontend/.env.local
NEXT_PUBLIC_CONTRACT_ID=<printed_contract_id>
NEXT_PUBLIC_TOKEN_ADDRESS=<xlm_native_asset_contract_id>
NEXT_PUBLIC_STELLAR_NETWORK=testnet
```

Get the XLM native asset contract ID:

```bash
stellar contract id asset --asset native --network testnet
```

---

## Project Structure

```
techlend/
├── contracts/
│   ├── Cargo.toml                    # Workspace manifest
│   └── techlend/
│       ├── Cargo.toml
│       └── src/
│           └── lib.rs                # Soroban smart contract + tests
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # Home / landing page
│   │   │   ├── equipment/page.tsx    # Equipment catalog + rental flow
│   │   │   └── my-rentals/page.tsx   # Rental dashboard
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── WalletButton.tsx      # Freighter connect / disconnect
│   │   │   ├── EquipmentCard.tsx
│   │   │   └── RentalModal.tsx       # Day picker + real payment submit
│   │   ├── context/
│   │   │   └── WalletContext.tsx     # Global wallet state
│   │   └── lib/
│   │       ├── stellar.ts            # SDK config + sendPayment()
│   │       ├── contract.ts           # Soroban contract calls
│   │       └── mockData.ts           # 12 demo equipment items
│   └── package.json
│
├── scripts/
│   └── make-tx.mjs                   # One-off testnet transaction script
│
├── transaction-id.json               # Proof-of-concept transaction record
├── deploy-testnet.sh                 # Full testnet deploy script
└── .env.example
```

---

## License

MIT — free to use, modify, and distribute.

---

*Built on [Stellar](https://stellar.org) · Powered by [Soroban](https://soroban.stellar.org)*

#!/bin/bash
# TechLend — Testnet Deploy Scripti
# Gereksinimler: Rust, Stellar CLI (stellar), jq

set -e

echo "🚀 TechLend kontratı Stellar Testnet'e deploy ediliyor..."

NETWORK="testnet"
RPC_URL="https://soroban-testnet.stellar.org"
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"

# 1. Kontratı derle
echo "📦 Derleniyor..."
cd contracts
stellar contract build
cd ..

WASM_PATH="contracts/target/wasm32-unknown-unknown/release/techlend.wasm"

# 2. Yeni anahtar oluştur (veya mevcut kullan)
if ! stellar keys show deployer --hd-path 0 2>/dev/null; then
  echo "🔑 Yeni deployer anahtarı oluşturuluyor..."
  stellar keys generate deployer --network testnet
fi

DEPLOYER=$(stellar keys address deployer)
echo "📋 Deployer: $DEPLOYER"

# 3. Testnet fonu al
echo "💰 Friendbot'tan XLM alınıyor..."
curl -s "https://friendbot.stellar.org?addr=$DEPLOYER" > /dev/null

# 4. Kontratı yükle
echo "⬆️  WASM yükleniyor..."
WASM_HASH=$(stellar contract upload \
  --network testnet \
  --source deployer \
  --wasm "$WASM_PATH")
echo "📌 WASM Hash: $WASM_HASH"

# 5. Kontratı deploy et
echo "🏗️  Kontrat deploy ediliyor..."
CONTRACT_ID=$(stellar contract deploy \
  --network testnet \
  --source deployer \
  --wasm-hash "$WASM_HASH")
echo "✅ Kontrat ID: $CONTRACT_ID"

# 6. Kontratı başlat
echo "⚙️  initialize() çağrılıyor..."
stellar contract invoke \
  --network testnet \
  --source deployer \
  --id "$CONTRACT_ID" \
  -- initialize

# 7. Test ekipmanı ekle
echo "📝 Örnek ekipman ekleniyor..."
stellar contract invoke \
  --network testnet \
  --source deployer \
  --id "$CONTRACT_ID" \
  -- add_equipment \
  --owner "$DEPLOYER" \
  --name "MacBook Pro 16 Test" \
  --description "Test ekipmanı" \
  --daily_rate 50000000 \
  --deposit 500000000 \
  --category "Bilgisayar"

echo ""
echo "🎉 Deploy tamamlandı!"
echo "================================"
echo "CONTRACT_ID=$CONTRACT_ID"
echo "================================"
echo ""
echo "frontend/.env.local dosyasına şunu ekle:"
echo "NEXT_PUBLIC_CONTRACT_ID=$CONTRACT_ID"
echo "NEXT_PUBLIC_STELLAR_NETWORK=testnet"
echo ""
echo "XLM Native token adresi için:"
echo "stellar contract id asset --asset native --network testnet"

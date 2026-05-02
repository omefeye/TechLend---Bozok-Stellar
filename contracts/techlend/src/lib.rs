#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype,
    token, Address, Env, String,
    symbol_short,
};

#[contracttype]
#[derive(Clone, Debug)]
pub enum DataKey {
    Equipment(u64),
    Rental(u64),
    EquipmentCount,
    RentalCount,
    ActiveRental(Address, u64),
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Equipment {
    pub id: u64,
    pub owner: Address,
    pub name: String,
    pub description: String,
    pub daily_rate: i128,
    pub deposit: i128,
    pub is_available: bool,
    pub category: String,
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum RentalStatus {
    Active,
    ReturnRequested,
    Completed,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Rental {
    pub id: u64,
    pub renter: Address,
    pub equipment_id: u64,
    pub start_ledger: u32,
    pub end_ledger: u32,
    pub days: u32,
    pub total_paid: i128,
    pub deposit_paid: i128,
    pub status: RentalStatus,
}

// ~115 gün (5 sn/ledger üzerinden)
const TTL_LEDGERS: u32 = 2_000_000;

#[contract]
pub struct TechLend;

#[contractimpl]
impl TechLend {
    pub fn initialize(env: Env) {
        if env.storage().instance().has(&DataKey::EquipmentCount) {
            panic!("already initialized");
        }
        env.storage().instance().set(&DataKey::EquipmentCount, &0u64);
        env.storage().instance().set(&DataKey::RentalCount, &0u64);
        env.storage().instance().extend_ttl(TTL_LEDGERS, TTL_LEDGERS);
    }

    /// Ekipman listeler. Öğrenciler veya kurumlar ekipmanlarını platforma ekler.
    pub fn add_equipment(
        env: Env,
        owner: Address,
        name: String,
        description: String,
        daily_rate: i128,
        deposit: i128,
        category: String,
    ) -> u64 {
        owner.require_auth();

        let count: u64 = env
            .storage()
            .instance()
            .get(&DataKey::EquipmentCount)
            .unwrap_or(0);
        let id = count + 1;

        let equipment = Equipment {
            id,
            owner,
            name,
            description,
            daily_rate,
            deposit,
            is_available: true,
            category,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Equipment(id), &equipment);
        env.storage().persistent().extend_ttl(
            &DataKey::Equipment(id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );
        env.storage()
            .instance()
            .set(&DataKey::EquipmentCount, &id);
        env.storage()
            .instance()
            .extend_ttl(TTL_LEDGERS, TTL_LEDGERS);

        env.events()
            .publish((symbol_short!("eq_add"),), (id,));

        id
    }

    /// Kiralama başlatır; kira bedeli + depozito token olarak sözleşmeye kilitlenir.
    pub fn rent_equipment(
        env: Env,
        renter: Address,
        equipment_id: u64,
        days: u32,
        token_address: Address,
    ) -> u64 {
        renter.require_auth();

        if days == 0 || days > 30 {
            panic!("days must be 1-30");
        }

        let mut equipment: Equipment = env
            .storage()
            .persistent()
            .get(&DataKey::Equipment(equipment_id))
            .expect("equipment not found");

        if !equipment.is_available {
            panic!("equipment not available");
        }

        let total_cost = equipment.daily_rate * days as i128;
        let total_payment = total_cost + equipment.deposit;

        let token_client = token::Client::new(&env, &token_address);
        token_client.transfer(&renter, &env.current_contract_address(), &total_payment);

        let rental_count: u64 = env
            .storage()
            .instance()
            .get(&DataKey::RentalCount)
            .unwrap_or(0);
        let rental_id = rental_count + 1;

        // ~1 gün = 17280 ledger (5 sn/ledger)
        let ledgers_per_day: u32 = 17_280;

        let rental = Rental {
            id: rental_id,
            renter: renter.clone(),
            equipment_id,
            start_ledger: env.ledger().sequence(),
            end_ledger: env.ledger().sequence() + (days * ledgers_per_day),
            days,
            total_paid: total_cost,
            deposit_paid: equipment.deposit,
            status: RentalStatus::Active,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &rental);
        env.storage().persistent().extend_ttl(
            &DataKey::Rental(rental_id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );
        env.storage().persistent().set(
            &DataKey::ActiveRental(renter.clone(), equipment_id),
            &rental_id,
        );
        env.storage().persistent().extend_ttl(
            &DataKey::ActiveRental(renter, equipment_id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );
        env.storage()
            .instance()
            .set(&DataKey::RentalCount, &rental_id);
        env.storage()
            .instance()
            .extend_ttl(TTL_LEDGERS, TTL_LEDGERS);

        equipment.is_available = false;
        env.storage()
            .persistent()
            .set(&DataKey::Equipment(equipment_id), &equipment);
        env.storage().persistent().extend_ttl(
            &DataKey::Equipment(equipment_id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );

        env.events()
            .publish((symbol_short!("rented"),), (rental_id, equipment_id));

        rental_id
    }

    /// Kiracı iade talebinde bulunur.
    pub fn request_return(env: Env, renter: Address, rental_id: u64) {
        renter.require_auth();

        let mut rental: Rental = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if rental.renter != renter {
            panic!("not renter");
        }
        if rental.status != RentalStatus::Active {
            panic!("rental not active");
        }

        rental.status = RentalStatus::ReturnRequested;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &rental);
        env.storage().persistent().extend_ttl(
            &DataKey::Rental(rental_id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );

        env.events()
            .publish((symbol_short!("ret_req"),), (rental_id,));
    }

    /// Ekipman sahibi iadeyi onaylar; kira bedelini alır, depozito kiracıya iade edilir.
    pub fn approve_return(
        env: Env,
        owner: Address,
        rental_id: u64,
        token_address: Address,
    ) {
        owner.require_auth();

        let mut rental: Rental = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        let mut equipment: Equipment = env
            .storage()
            .persistent()
            .get(&DataKey::Equipment(rental.equipment_id))
            .expect("equipment not found");

        if equipment.owner != owner {
            panic!("not owner");
        }

        let token_client = token::Client::new(&env, &token_address);

        // Kira bedelini sahibine aktar
        token_client.transfer(
            &env.current_contract_address(),
            &owner,
            &rental.total_paid,
        );

        // Depozito kiracıya iade
        token_client.transfer(
            &env.current_contract_address(),
            &rental.renter,
            &rental.deposit_paid,
        );

        rental.status = RentalStatus::Completed;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &rental);

        equipment.is_available = true;
        env.storage()
            .persistent()
            .set(&DataKey::Equipment(equipment.id), &equipment);
        env.storage().persistent().extend_ttl(
            &DataKey::Equipment(equipment.id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );

        env.storage().persistent().remove(&DataKey::ActiveRental(
            rental.renter.clone(),
            rental.equipment_id,
        ));

        env.events()
            .publish((symbol_short!("returned"),), (rental_id,));
    }

    /// Ekipman sahibi müsaitlik durumunu günceller.
    pub fn set_availability(
        env: Env,
        owner: Address,
        equipment_id: u64,
        is_available: bool,
    ) {
        owner.require_auth();

        let mut equipment: Equipment = env
            .storage()
            .persistent()
            .get(&DataKey::Equipment(equipment_id))
            .expect("equipment not found");

        if equipment.owner != owner {
            panic!("not owner");
        }

        equipment.is_available = is_available;
        env.storage()
            .persistent()
            .set(&DataKey::Equipment(equipment_id), &equipment);
        env.storage().persistent().extend_ttl(
            &DataKey::Equipment(equipment_id),
            TTL_LEDGERS,
            TTL_LEDGERS,
        );
    }

    pub fn get_equipment(env: Env, equipment_id: u64) -> Option<Equipment> {
        env.storage()
            .persistent()
            .get(&DataKey::Equipment(equipment_id))
    }

    pub fn get_rental(env: Env, rental_id: u64) -> Option<Rental> {
        env.storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
    }

    pub fn equipment_count(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::EquipmentCount)
            .unwrap_or(0)
    }

    pub fn rental_count(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::RentalCount)
            .unwrap_or(0)
    }

    pub fn get_active_rental(
        env: Env,
        renter: Address,
        equipment_id: u64,
    ) -> Option<u64> {
        env.storage()
            .persistent()
            .get(&DataKey::ActiveRental(renter, equipment_id))
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::{token, Address, Env, String};

    #[test]
    fn test_full_rental_lifecycle() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register_contract(None, TechLend);
        let client = TechLendClient::new(&env, &contract_id);

        let owner = Address::generate(&env);
        let renter = Address::generate(&env);
        let token_admin = Address::generate(&env);

        let token_id = env.register_stellar_asset_contract_v2(token_admin.clone());
        let token_client = token::Client::new(&env, &token_id.address());
        let token_admin_client = token::StellarAssetClient::new(&env, &token_id.address());

        // Kiracıya 1000 XLM mint et
        token_admin_client.mint(&renter, &1_000_0000000i128);

        client.initialize();

        // Ekipman ekle: 5 XLM/gün, 50 XLM depozito
        let eq_id = client.add_equipment(
            &owner,
            &String::from_str(&env, "MacBook Pro 16"),
            &String::from_str(&env, "Apple M3 Pro, 36GB RAM"),
            &5_0000000i128,
            &50_0000000i128,
            &String::from_str(&env, "Bilgisayar"),
        );
        assert_eq!(eq_id, 1);
        assert_eq!(client.equipment_count(), 1);

        // 3 günlük kiralama: 15 XLM kira + 50 XLM depozito = 65 XLM
        let rental_id = client.rent_equipment(
            &renter,
            &eq_id,
            &3u32,
            &token_id.address(),
        );
        assert_eq!(rental_id, 1);

        let eq = client.get_equipment(&eq_id).unwrap();
        assert!(!eq.is_available, "Equipment should be unavailable after rental");

        let rental = client.get_rental(&rental_id).unwrap();
        assert_eq!(rental.status, RentalStatus::Active);
        assert_eq!(rental.days, 3u32);
        assert_eq!(rental.total_paid, 15_0000000i128);
        assert_eq!(rental.deposit_paid, 50_0000000i128);

        // Kira sonrası bakiye: 1000 - 65 = 935 XLM
        assert_eq!(token_client.balance(&renter), 935_0000000i128);

        // İade talebi
        client.request_return(&renter, &rental_id);
        let rental = client.get_rental(&rental_id).unwrap();
        assert_eq!(rental.status, RentalStatus::ReturnRequested);

        // Sahip iade onaylar
        client.approve_return(&owner, &rental_id, &token_id.address());

        // Ekipman tekrar müsait olmalı
        let eq = client.get_equipment(&eq_id).unwrap();
        assert!(eq.is_available, "Equipment should be available after return");

        // Kiracı depozitosunu geri almalı: 935 + 50 = 985 XLM
        assert_eq!(token_client.balance(&renter), 985_0000000i128);

        // Sahip kira bedelini almalı: 15 XLM
        assert_eq!(token_client.balance(&owner), 15_0000000i128);

        let rental = client.get_rental(&rental_id).unwrap();
        assert_eq!(rental.status, RentalStatus::Completed);
    }

    #[test]
    #[should_panic(expected = "equipment not available")]
    fn test_double_rent_fails() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register_contract(None, TechLend);
        let client = TechLendClient::new(&env, &contract_id);

        let owner = Address::generate(&env);
        let renter1 = Address::generate(&env);
        let renter2 = Address::generate(&env);
        let token_admin = Address::generate(&env);

        let token_id = env.register_stellar_asset_contract_v2(token_admin.clone());
        let token_admin_client = token::StellarAssetClient::new(&env, &token_id.address());
        token_admin_client.mint(&renter1, &500_0000000i128);
        token_admin_client.mint(&renter2, &500_0000000i128);

        client.initialize();
        let eq_id = client.add_equipment(
            &owner,
            &String::from_str(&env, "Laptop"),
            &String::from_str(&env, "Test laptop"),
            &5_0000000i128,
            &50_0000000i128,
            &String::from_str(&env, "Bilgisayar"),
        );

        client.rent_equipment(&renter1, &eq_id, &1u32, &token_id.address());
        // Bu çağrı panik yapmalı
        client.rent_equipment(&renter2, &eq_id, &1u32, &token_id.address());
    }
}

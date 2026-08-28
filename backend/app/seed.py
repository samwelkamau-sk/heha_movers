"""
seed.py — Populate the database with realistic mover companies and demo data.

Usage (from backend/):
    pipenv run flask --app run shell < app/seed.py
    OR:
    pipenv run python -c "from app.seed import seed_all; seed_all()"
"""

from app import create_app
from app.extensions import db
from app.models.mover import Mover
from app.models.booking import Booking
from app.users.model import User


# 15 realistic US moving companies with real city lat/lng
MOVERS_DATA = [
    {
        "company_name": "Apex Logistics Group",
        "license_number": "DOT-893021",
        "contact_email": "dispatch@apexlogistics.com",
        "support_phone": "(800) 555-0186",
        "fleet_types": "Sprinter Van,18ft Box Truck,26ft Box Truck",
        "coverage_zones": "Greater Metropolitan Area,Interstate (TX, OK, LA)",
        "base_hourly_rate": 150.0,
        "distance_surcharge": 2.50,
        "volume_multiplier": 1.2,
        "rating": 4.8,
        "total_reviews": 312,
        "total_moves": 1840,
        "city": "Austin",
        "state": "TX",
        "latitude": 30.2672,
        "longitude": -97.7431,
    },
    {
        "company_name": "Empire State Movers",
        "license_number": "DOT-741209",
        "contact_email": "ops@empirestatemove.com",
        "support_phone": "(212) 555-0147",
        "fleet_types": "Sprinter Van,16ft Box Truck",
        "coverage_zones": "Greater NYC,New Jersey,Connecticut",
        "base_hourly_rate": 195.0,
        "distance_surcharge": 3.50,
        "volume_multiplier": 1.3,
        "rating": 4.6,
        "total_reviews": 528,
        "total_moves": 3210,
        "city": "New York",
        "state": "NY",
        "latitude": 40.7128,
        "longitude": -74.0060,
    },
    {
        "company_name": "Bay Area Relocation Pros",
        "license_number": "DOT-558834",
        "contact_email": "hello@barelpros.com",
        "support_phone": "(415) 555-0293",
        "fleet_types": "Sprinter Van,18ft Box Truck,26ft Box Truck,Storage Container",
        "coverage_zones": "Bay Area,Sacramento Valley,Silicon Valley",
        "base_hourly_rate": 175.0,
        "distance_surcharge": 3.00,
        "volume_multiplier": 1.2,
        "rating": 4.9,
        "total_reviews": 741,
        "total_moves": 4102,
        "city": "San Francisco",
        "state": "CA",
        "latitude": 37.7749,
        "longitude": -122.4194,
    },
    {
        "company_name": "Windy City Movers",
        "license_number": "DOT-329017",
        "contact_email": "bookings@windycitymove.com",
        "support_phone": "(312) 555-0088",
        "fleet_types": "Sprinter Van,16ft Box Truck,24ft Box Truck",
        "coverage_zones": "Chicagoland,Milwaukee,Indianapolis",
        "base_hourly_rate": 140.0,
        "distance_surcharge": 2.25,
        "volume_multiplier": 1.1,
        "rating": 4.7,
        "total_reviews": 420,
        "total_moves": 2650,
        "city": "Chicago",
        "state": "IL",
        "latitude": 41.8781,
        "longitude": -87.6298,
    },
    {
        "company_name": "Lone Star Moving Co.",
        "license_number": "DOT-682450",
        "contact_email": "info@lonestarmoving.com",
        "support_phone": "(713) 555-0119",
        "fleet_types": "18ft Box Truck,26ft Box Truck",
        "coverage_zones": "Houston Metro,Gulf Coast,Dallas-Fort Worth",
        "base_hourly_rate": 130.0,
        "distance_surcharge": 2.00,
        "volume_multiplier": 1.15,
        "rating": 4.5,
        "total_reviews": 287,
        "total_moves": 1920,
        "city": "Houston",
        "state": "TX",
        "latitude": 29.7604,
        "longitude": -95.3698,
    },
    {
        "company_name": "Pacific Coast Relocations",
        "license_number": "DOT-915733",
        "contact_email": "dispatch@pacificcoastrelo.com",
        "support_phone": "(310) 555-0222",
        "fleet_types": "Sprinter Van,16ft Box Truck,26ft Box Truck,Piano Truck",
        "coverage_zones": "Greater LA,Orange County,San Diego,Inland Empire",
        "base_hourly_rate": 165.0,
        "distance_surcharge": 2.75,
        "volume_multiplier": 1.2,
        "rating": 4.7,
        "total_reviews": 619,
        "total_moves": 3580,
        "city": "Los Angeles",
        "state": "CA",
        "latitude": 34.0522,
        "longitude": -118.2437,
    },
    {
        "company_name": "Phoenix Moving Solutions",
        "license_number": "DOT-477821",
        "contact_email": "ops@phoenixmoving.com",
        "support_phone": "(602) 555-0355",
        "fleet_types": "Sprinter Van,18ft Box Truck",
        "coverage_zones": "Phoenix Metro,Scottsdale,Tempe,Tucson",
        "base_hourly_rate": 125.0,
        "distance_surcharge": 1.90,
        "volume_multiplier": 1.1,
        "rating": 4.4,
        "total_reviews": 198,
        "total_moves": 1100,
        "city": "Phoenix",
        "state": "AZ",
        "latitude": 33.4484,
        "longitude": -112.0740,
    },
    {
        "company_name": "Mile High Movers",
        "license_number": "DOT-234561",
        "contact_email": "team@milehighmovers.com",
        "support_phone": "(720) 555-0488",
        "fleet_types": "Sprinter Van,16ft Box Truck,24ft Box Truck",
        "coverage_zones": "Denver Metro,Boulder,Colorado Springs",
        "base_hourly_rate": 145.0,
        "distance_surcharge": 2.40,
        "volume_multiplier": 1.15,
        "rating": 4.8,
        "total_reviews": 356,
        "total_moves": 2100,
        "city": "Denver",
        "state": "CO",
        "latitude": 39.7392,
        "longitude": -104.9903,
    },
    {
        "company_name": "Emerald City Relocation",
        "license_number": "DOT-103892",
        "contact_email": "hello@emeraldcityrelo.com",
        "support_phone": "(206) 555-0561",
        "fleet_types": "Sprinter Van,18ft Box Truck,26ft Box Truck",
        "coverage_zones": "Seattle Metro,Bellevue,Tacoma,Olympia",
        "base_hourly_rate": 160.0,
        "distance_surcharge": 2.60,
        "volume_multiplier": 1.2,
        "rating": 4.9,
        "total_reviews": 482,
        "total_moves": 2840,
        "city": "Seattle",
        "state": "WA",
        "latitude": 47.6062,
        "longitude": -122.3321,
    },
    {
        "company_name": "ATL Premier Movers",
        "license_number": "DOT-867321",
        "contact_email": "info@atlpremiermovers.com",
        "support_phone": "(404) 555-0634",
        "fleet_types": "16ft Box Truck,26ft Box Truck,Storage Container",
        "coverage_zones": "Atlanta Metro,Marietta,Alpharetta,Savannah",
        "base_hourly_rate": 135.0,
        "distance_surcharge": 2.10,
        "volume_multiplier": 1.1,
        "rating": 4.6,
        "total_reviews": 271,
        "total_moves": 1750,
        "city": "Atlanta",
        "state": "GA",
        "latitude": 33.7490,
        "longitude": -84.3880,
    },
    {
        "company_name": "Liberty Moving & Storage",
        "license_number": "DOT-559012",
        "contact_email": "dispatch@libertymoving.com",
        "support_phone": "(617) 555-0707",
        "fleet_types": "Sprinter Van,16ft Box Truck,Climate Storage",
        "coverage_zones": "Boston Metro,Providence,Worcester,Cape Cod",
        "base_hourly_rate": 170.0,
        "distance_surcharge": 3.00,
        "volume_multiplier": 1.25,
        "rating": 4.7,
        "total_reviews": 398,
        "total_moves": 2310,
        "city": "Boston",
        "state": "MA",
        "latitude": 42.3601,
        "longitude": -71.0589,
    },
    {
        "company_name": "Sunshine State Movers",
        "license_number": "DOT-712244",
        "contact_email": "ops@sunshinestatemove.com",
        "support_phone": "(305) 555-0780",
        "fleet_types": "Sprinter Van,18ft Box Truck,26ft Box Truck",
        "coverage_zones": "Miami-Dade,Broward,Palm Beach,Florida Keys",
        "base_hourly_rate": 145.0,
        "distance_surcharge": 2.30,
        "volume_multiplier": 1.15,
        "rating": 4.5,
        "total_reviews": 334,
        "total_moves": 2050,
        "city": "Miami",
        "state": "FL",
        "latitude": 25.7617,
        "longitude": -80.1918,
    },
    {
        "company_name": "Steel City Relocation",
        "license_number": "DOT-448820",
        "contact_email": "team@steelcityrelo.com",
        "support_phone": "(412) 555-0853",
        "fleet_types": "Sprinter Van,16ft Box Truck",
        "coverage_zones": "Pittsburgh Metro,Allegheny County,Morgantown WV",
        "base_hourly_rate": 120.0,
        "distance_surcharge": 1.80,
        "volume_multiplier": 1.1,
        "rating": 4.3,
        "total_reviews": 152,
        "total_moves": 890,
        "city": "Pittsburgh",
        "state": "PA",
        "latitude": 40.4406,
        "longitude": -79.9959,
    },
    {
        "company_name": "Desert Southwest Movers",
        "license_number": "DOT-995671",
        "contact_email": "hello@desertsouthwest.com",
        "support_phone": "(702) 555-0926",
        "fleet_types": "Sprinter Van,24ft Box Truck,Climate Storage",
        "coverage_zones": "Las Vegas Valley,Henderson,Boulder City",
        "base_hourly_rate": 130.0,
        "distance_surcharge": 2.00,
        "volume_multiplier": 1.1,
        "rating": 4.6,
        "total_reviews": 243,
        "total_moves": 1480,
        "city": "Las Vegas",
        "state": "NV",
        "latitude": 36.1699,
        "longitude": -115.1398,
    },
    {
        "company_name": "Twin Cities Precision Movers",
        "license_number": "DOT-381120",
        "contact_email": "dispatch@twincitiesmovers.com",
        "support_phone": "(612) 555-0999",
        "fleet_types": "Sprinter Van,18ft Box Truck,26ft Box Truck",
        "coverage_zones": "Minneapolis-St. Paul Metro,Duluth,Rochester",
        "base_hourly_rate": 140.0,
        "distance_surcharge": 2.20,
        "volume_multiplier": 1.15,
        "rating": 4.8,
        "total_reviews": 289,
        "total_moves": 1720,
        "city": "Minneapolis",
        "state": "MN",
        "latitude": 44.9778,
        "longitude": -93.2650,
    },
]


# 10 authentic Kenyan moving companies with real KES rates & lat/lng
KENYAN_MOVERS_DATA = [
    {
        "company_name": "Cube Movers Kenya",
        "license_number": "NTSA-K-98321",
        "contact_email": "info@cubemovers.co.ke",
        "support_phone": "+254 700 000 111",
        "fleet_types": "Canter Truck (3-Ton),7-Ton FH Truck,Sprinter Van,Bubble Wrap & Crate Service",
        "coverage_zones": "Nairobi Metro, Kilimani, Westlands, Karen, Lavington, Kiambu, Machakos",
        "base_hourly_rate": 3500.0,
        "distance_surcharge": 150.0,
        "volume_multiplier": 1.2,
        "rating": 4.9,
        "total_reviews": 840,
        "total_moves": 5100,
        "city": "Nairobi",
        "state": "Nairobi County",
        "latitude": -1.286389,
        "longitude": 36.817223,
        "currency": "KES",
    },
    {
        "company_name": "Absolute Movers Kenya",
        "license_number": "NTSA-K-77120",
        "contact_email": "dispatch@absolutemovers.co.ke",
        "support_phone": "+254 711 222 333",
        "fleet_types": "3-Ton Box Truck,5-Ton Truck,Packaging Crew",
        "coverage_zones": "Nairobi, Nakuru, Eldoret, Kisumu, Thika",
        "base_hourly_rate": 3000.0,
        "distance_surcharge": 120.0,
        "volume_multiplier": 1.15,
        "rating": 4.8,
        "total_reviews": 410,
        "total_moves": 2900,
        "city": "Nairobi",
        "state": "Nairobi County",
        "latitude": -1.2647,
        "longitude": 36.8041,
        "currency": "KES",
    },
    {
        "company_name": "Taylor Movers Kenya",
        "license_number": "NTSA-K-55410",
        "contact_email": "service@taylormovers.co.ke",
        "support_phone": "+254 722 444 555",
        "fleet_types": "Diplomatic Crate Truck,Climate-Controlled Van,26ft Container Truck",
        "coverage_zones": "Gigiri, Runda, Muthaiga, Nyali, EAC Cross-Border",
        "base_hourly_rate": 4500.0,
        "distance_surcharge": 180.0,
        "volume_multiplier": 1.3,
        "rating": 4.95,
        "total_reviews": 620,
        "total_moves": 3800,
        "city": "Nairobi",
        "state": "Nairobi County",
        "latitude": -1.2330,
        "longitude": 36.8190,
        "currency": "KES",
    },
    {
        "company_name": "Mombasa Ocean Express Movers",
        "license_number": "NTSA-K-33490",
        "contact_email": "coast@smartmove.co.ke",
        "support_phone": "+254 733 666 777",
        "fleet_types": "3-Ton Canter Truck,Pick-up Van",
        "coverage_zones": "Mombasa Island, Nyali, Bamburi, Diani, Malindi, Kilifi",
        "base_hourly_rate": 2800.0,
        "distance_surcharge": 110.0,
        "volume_multiplier": 1.1,
        "rating": 4.7,
        "total_reviews": 290,
        "total_moves": 1650,
        "city": "Mombasa",
        "state": "Mombasa County",
        "latitude": -4.0435,
        "longitude": 39.6682,
        "currency": "KES",
    },
    {
        "company_name": "Rift Valley Swift Movers",
        "license_number": "NTSA-K-88123",
        "contact_email": "nakuru@smartmove.co.ke",
        "support_phone": "+254 755 888 999",
        "fleet_types": "3-Ton Box Truck,Sprinter Van",
        "coverage_zones": "Nakuru City, Naivasha, Gilgil, Kericho, Njoro",
        "base_hourly_rate": 2500.0,
        "distance_surcharge": 100.0,
        "volume_multiplier": 1.1,
        "rating": 4.6,
        "total_reviews": 185,
        "total_moves": 1120,
        "city": "Nakuru",
        "state": "Nakuru County",
        "latitude": -0.3031,
        "longitude": 36.0800,
        "currency": "KES",
    },
    {
        "company_name": "Lakeside Logistics Kenya",
        "license_number": "NTSA-K-66432",
        "contact_email": "kisumu@smartmove.co.ke",
        "support_phone": "+254 744 111 222",
        "fleet_types": "Canter Box Truck,Pick-up Van,Furniture Dismantling Team",
        "coverage_zones": "Kisumu Metro, Riat Hills, Kakamega, Busia, Homabay",
        "base_hourly_rate": 2600.0,
        "distance_surcharge": 105.0,
        "volume_multiplier": 1.12,
        "rating": 4.75,
        "total_reviews": 215,
        "total_moves": 1400,
        "city": "Kisumu",
        "state": "Kisumu County",
        "latitude": -0.0917,
        "longitude": 34.7680,
        "currency": "KES",
    },
    {
        "company_name": "Highland Movers Eldoret",
        "license_number": "NTSA-K-44901",
        "contact_email": "eldoret@smartmove.co.ke",
        "support_phone": "+254 766 333 444",
        "fleet_types": "3-Ton Canter,5-Ton Truck",
        "coverage_zones": "Elgon View, Kapsoya, Nandi, Kitale, Eldoret Metro",
        "base_hourly_rate": 2400.0,
        "distance_surcharge": 95.0,
        "volume_multiplier": 1.1,
        "rating": 4.65,
        "total_reviews": 160,
        "total_moves": 980,
        "city": "Eldoret",
        "state": "Uasin Gishu County",
        "latitude": 0.5143,
        "longitude": 35.2698,
        "currency": "KES",
    },
    {
        "company_name": "Boma Relocations Kenya",
        "license_number": "NTSA-K-60982",
        "contact_email": "karen@smartmove.co.ke",
        "support_phone": "+254 777 555 666",
        "fleet_types": "7-Ton Heavy Duty Truck,3-Ton Canter,Packing & Wooden Crating",
        "coverage_zones": "Karen, Langata, Ngong, Syokimau, Kitengela, Athi River",
        "base_hourly_rate": 3800.0,
        "distance_surcharge": 160.0,
        "volume_multiplier": 1.25,
        "rating": 4.85,
        "total_reviews": 340,
        "total_moves": 2100,
        "city": "Nairobi",
        "state": "Nairobi County",
        "latitude": -1.3200,
        "longitude": 36.7200,
        "currency": "KES",
    },
    {
        "company_name": "Mount Kenya Relocations",
        "license_number": "NTSA-K-60211",
        "contact_email": "nanyuki@smartmove.co.ke",
        "support_phone": "+254 788 999 000",
        "fleet_types": "3-Ton Canter,All-Terrain Van",
        "coverage_zones": "Nanyuki, Nyeri, Karatina, Thika, Murang'a",
        "base_hourly_rate": 2700.0,
        "distance_surcharge": 115.0,
        "volume_multiplier": 1.1,
        "rating": 4.7,
        "total_reviews": 190,
        "total_moves": 1050,
        "city": "Nanyuki",
        "state": "Laikipia County",
        "latitude": 0.0167,
        "longitude": 37.0728,
        "currency": "KES",
    },
    {
        "company_name": "Kilimani Quick Relocators",
        "license_number": "NTSA-K-71190",
        "contact_email": "kilimani@smartmove.co.ke",
        "support_phone": "+254 799 123 456",
        "fleet_types": "Sprinter Van,3-Ton Box Truck,Elevator Hoist Crew",
        "coverage_zones": "Kilimani, Kileleshwa, Lavington, Parklands, Westlands",
        "base_hourly_rate": 3200.0,
        "distance_surcharge": 130.0,
        "volume_multiplier": 1.2,
        "rating": 4.8,
        "total_reviews": 510,
        "total_moves": 3100,
        "city": "Nairobi",
        "state": "Nairobi County",
        "latitude": -1.2901,
        "longitude": 36.7865,
        "currency": "KES",
    },
]


def seed_movers(app):
    with app.app_context():
        count = 0
        all_movers = MOVERS_DATA + KENYAN_MOVERS_DATA
        for data in all_movers:
            existing = Mover.query.filter_by(
                license_number=data["license_number"]
            ).first()
            if existing:
                continue
            mover = Mover(**data)
            db.session.add(mover)
            count += 1
        db.session.commit()
        print(f"✅  Seeded {count} new movers ({len(all_movers)} total in catalog).")



def seed_demo_users(app):
    """Create demo accounts for each role."""
    with app.app_context():
        demos = [
            {"name": "Alice Chen", "email": "client@demo.com",
             "password": "password123", "role": "client"},
            {"name": "Marcus Johnson", "email": "mover@demo.com",
             "password": "password123", "role": "mover"},
            {"name": "Admin User", "email": "admin@demo.com",
             "password": "password123", "role": "admin"},
        ]
        for d in demos:
            if User.query.filter_by(email=d["email"]).first():
                continue
            u = User(name=d["name"], email=d["email"], role=d["role"])
            u.set_password(d["password"])
            db.session.add(u)
        db.session.commit()
        print("✅  Seeded demo users (client@demo.com, mover@demo.com, admin@demo.com — password: password123)")

        # Link the demo mover account to the first active mover company
        mover_user = User.query.filter_by(email="mover@demo.com").first()
        if mover_user and not mover_user.mover_id:
            apex = Mover.query.filter_by(license_number="DOT-893021").first()
            if apex:
                mover_user.mover_id = apex.id
                db.session.commit()
                print(f"✅  Linked mover@demo.com to {apex.company_name}")

        # Create additional mover demo accounts for a few different companies
        extra_mover_accounts = [
            {"email": "empire.movers@demo.com", "name": "Empire Staff", "license": "DOT-741209"},
            {"email": "bayarea.movers@demo.com", "name": "Bay Area Staff", "license": "DOT-558834"},
            {"email": "windycity.movers@demo.com", "name": "Windy City Staff", "license": "DOT-329017"},
            {"email": "lonestar.movers@demo.com", "name": "Lone Star Staff", "license": "DOT-682450"},
            {"email": "pacific.movers@demo.com", "name": "Pacific Coast Staff", "license": "DOT-915733"},
        ]
        for account in extra_mover_accounts:
            if User.query.filter_by(email=account["email"]).first():
                continue
            mover = Mover.query.filter_by(license_number=account["license"]).first()
            if not mover:
                continue
            u = User(name=account["name"], email=account["email"], role="mover", mover_id=mover.id)
            u.set_password("password123")
            db.session.add(u)
            db.session.commit()
            print(f"✅  Created mover account {account['email']} linked to {mover.company_name}")


def seed_demo_bookings(app):
    """Create a demo booking for the client account and link the
    demo mover account to a real mover company so the job board,
    inventory and tracking screens have live data to render."""
    from datetime import date, timedelta
    from app.models.booking import Booking
    from app.models.inventory import InventoryItem

    with app.app_context():
        client = User.query.filter_by(email="client@demo.com").first()
        mover_user = User.query.filter_by(email="mover@demo.com").first()
        apex = Mover.query.filter_by(license_number="DOT-893021").first()

        if not client or not apex:
            return

        # Link the demo mover account to Apex Logistics Group (id 1)
        if mover_user and mover_user.mover_id != apex.id:
            mover_user.mover_id = apex.id
            db.session.commit()

        if Booking.query.filter_by(client_id=client.id).first():
            print("✅  Demo booking already present — skipping.")
            return

        tomorrow = date.today() + timedelta(days=1)

        bookings = [
            Booking(
                client_id=client.id, mover_id=apex.id,
                moving_date=tomorrow, status="pending",
                pickup_address="442 Willow Creek Rd, Austin, TX 78704",
                pickup_latitude=30.3044, pickup_longitude=-97.7200,
                destination_address="8800 Tech Blvd, Austin, TX 78759",
                destination_latitude=30.4073, destination_longitude=-97.7299,
                quote_total=1250.00, distance_km=18.4, estimated_hours=4.0,
            ),
            Booking(
                client_id=client.id, mover_id=apex.id,
                moving_date=date.today(), status="in_progress",
                pickup_address="123 Corporate Ave, New York, NY 10001",
                pickup_latitude=40.7128, pickup_longitude=-74.0060,
                destination_address="55 Hudson Yards, New York, NY 10001",
                destination_latitude=40.7520, destination_longitude=-74.0020,
                quote_total=980.00, distance_km=6.2, estimated_hours=3.5,
            ),
            Booking(
                client_id=client.id, mover_id=apex.id,
                moving_date=date.today() - timedelta(days=3), status="completed",
                pickup_address="8800 Tech Blvd, Austin, TX 78759",
                destination_address="442 Willow Creek Rd, Austin, TX 78704",
                quote_total=1100.00, distance_km=18.4, estimated_hours=4.0,
            ),
        ]
        db.session.add_all(bookings)
        db.session.commit()

        # Seed inventory for the in-progress booking so the checklist renders
        inventory = [
            InventoryItem(booking_id=bookings[1].id, room="Living Room", item_name="Sofa (3-Seater)", quantity=1, is_packed=True),
            InventoryItem(booking_id=bookings[1].id, room="Living Room", item_name="Coffee Table", quantity=1, is_packed=True),
            InventoryItem(booking_id=bookings[1].id, room="Living Room", item_name="TV & Media Console", quantity=1, is_packed=False),
            InventoryItem(booking_id=bookings[1].id, room="Kitchen", item_name="Dining Table", quantity=1, is_packed=True),
            InventoryItem(booking_id=bookings[1].id, room="Kitchen", item_name="Pots & Pans (2 Boxes)", quantity=2, is_packed=True),
            InventoryItem(booking_id=bookings[1].id, room="Kitchen", item_name="Fragile Dishware (3 Boxes)", quantity=3, is_packed=False),
            InventoryItem(booking_id=bookings[1].id, room="Master Bedroom", item_name="Queen Bed Frame", quantity=1, is_packed=False),
            InventoryItem(booking_id=bookings[1].id, room="Master Bedroom", item_name="Clothing (5 Wardrobe Boxes)", quantity=5, is_packed=False),
        ]
        db.session.add_all(inventory)
        db.session.commit()
        print(f"✅  Seeded {len(bookings)} demo bookings + inventory for client@demo.com.")


def seed_demo_messages(app):
    """Seed realistic conversation threads for the demo bookings."""
    from datetime import datetime, timedelta
    from app.models.message import Message

    with app.app_context():
        client = User.query.filter_by(email="client@demo.com").first()
        mover_user = User.query.filter_by(email="mover@demo.com").first()
        if not client or not mover_user:
            return

        bookings = Booking.query.filter_by(client_id=client.id).all()
        if not bookings:
            return

        threads = [
            {
                "booking_id": bookings[0].id,
                "messages": [
                    {
                        "sender_id": client.id,
                        "body": "Hi, I'm interested in booking a move for next week. Is the pending slot still open?",
                        "created_at": datetime.utcnow() - timedelta(hours=5),
                        "read_at": datetime.utcnow() - timedelta(hours=4, minutes=50),
                    },
                    {
                        "sender_id": mover_user.id,
                        "body": "Hi Alice! Yes, we have availability for that date. Could you confirm the exact pickup and destination addresses?",
                        "created_at": datetime.utcnow() - timedelta(hours=4, minutes=45),
                        "read_at": datetime.utcnow() - timedelta(hours=4, minutes=30),
                    },
                    {
                        "sender_id": client.id,
                        "body": "Pickup is 442 Willow Creek Rd and we're moving to 8800 Tech Blvd.",
                        "created_at": datetime.utcnow() - timedelta(hours=4, minutes=20),
                        "read_at": None,
                    },
                ],
            },
            {
                "booking_id": bookings[1].id,
                "messages": [
                    {
                        "sender_id": client.id,
                        "body": "The crew just arrived. Should I be home to let them in?",
                        "created_at": datetime.utcnow() - timedelta(hours=2),
                        "read_at": datetime.utcnow() - timedelta(hours=1, minutes=55),
                    },
                    {
                        "sender_id": mover_user.id,
                        "body": "Yes, please meet us at the lobby. We'll need access to the elevator for about 45 minutes.",
                        "created_at": datetime.utcnow() - timedelta(hours=1, minutes=50),
                        "read_at": datetime.utcnow() - timedelta(hours=1, minutes=45),
                    },
                    {
                        "sender_id": client.id,
                        "body": "On my way down now.",
                        "created_at": datetime.utcnow() - timedelta(hours=1, minutes=40),
                        "read_at": datetime.utcnow() - timedelta(hours=1, minutes=35),
                    },
                    {
                        "sender_id": mover_user.id,
                        "body": "Great, we're unloading the truck now. I'll send you a photo update once the living room items are placed.",
                        "created_at": datetime.utcnow() - timedelta(minutes=20),
                        "read_at": None,
                    },
                ],
            },
            {
                "booking_id": bookings[2].id,
                "messages": [
                    {
                        "sender_id": client.id,
                        "body": "Can you leave the boxes in the garage instead of the kitchen?",
                        "created_at": datetime.utcnow() - timedelta(days=3, hours=2),
                        "read_at": datetime.utcnow() - timedelta(days=3, hours=1, minutes=50),
                    },
                    {
                        "sender_id": mover_user.id,
                        "body": "Sure, we'll stage everything in the garage. Let me know if the new place needs any furniture reassembly.",
                        "created_at": datetime.utcnow() - timedelta(days=3, hours=1, minutes=40),
                        "read_at": datetime.utcnow() - timedelta(days=3, hours=1, minutes=30),
                    },
                    {
                        "sender_id": client.id,
                        "body": "That would be great — the bed frame needs to be put back together.",
                        "created_at": datetime.utcnow() - timedelta(days=3, hours=1, minutes=20),
                        "read_at": datetime.utcnow() - timedelta(days=3, hours=1, minutes=10),
                    },
                    {
                        "sender_id": mover_user.id,
                        "body": "Done. The bed frame and dining table are both reassembled. Let us know if you need anything else!",
                        "created_at": datetime.utcnow() - timedelta(days=2, hours=4),
                        "read_at": datetime.utcnow() - timedelta(days=2, hours=3, minutes=50),
                    },
                ],
            },
        ]

        created = 0
        for thread in threads:
            if Message.query.filter_by(booking_id=thread["booking_id"]).first():
                continue
            for msg in thread["messages"]:
                db.session.add(Message(
                    booking_id=thread["booking_id"],
                    sender_id=msg["sender_id"],
                    body=msg["body"],
                    created_at=msg["created_at"],
                    read_at=msg["read_at"],
                ))
                created += 1
        db.session.commit()
        print(f"✅  Seeded {created} demo messages across {len(threads)} conversations.")


def seed_all():
    app = create_app()
    with app.app_context():
        db.create_all()
    seed_movers(app)
    seed_demo_users(app)
    seed_demo_bookings(app)
    seed_demo_messages(app)
    print("✅  Seed complete!")


if __name__ == "__main__":
    seed_all()
